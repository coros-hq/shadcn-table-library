// Reads, with the TypeScript compiler, what a table's demo renders: the main
// component, its props and the sample values the demo passes to them.
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import ts from 'typescript'

export function createAnalyzer(entryFiles) {
  const config = ts.parseJsonConfigFileContent(
    ts.readConfigFile('tsconfig.json', ts.sys.readFile).config,
    ts.sys,
    '.',
  )
  const program = ts.createProgram(
    entryFiles.map((f) => resolve(f)),
    config.options,
  )
  const checker = program.getTypeChecker()

  return function analyze(entryFile, demoName) {
    const source = program.getSourceFile(resolve(entryFile))
    const demo = findDeclaration(source, demoName)
    const target = findTarget(source, demo)
    if (!target) return null

    const declaration = target.declaration
    const signature = checker
      .getTypeAtLocation(declaration.name)
      .getCallSignatures()[0]
    const parameter = signature?.getParameters()[0]
    if (!parameter) return null
    const defaults = destructuringDefaults(declaration)
    const propsType = checker.getTypeOfSymbolAtLocation(parameter, declaration)

    const props = checker.getPropertiesOfType(propsType).map((symbol) => {
      const node = symbol.valueDeclaration ?? symbol.declarations?.[0]
      const type = checker.getTypeOfSymbolAtLocation(symbol, declaration)
      const optional = Boolean(symbol.flags & ts.SymbolFlags.Optional)
      const written = node?.type?.getText().replace(/\s+/g, ' ')
      return {
        name: symbol.name,
        type: written ?? checker.typeToString(type),
        required: !optional,
        defaultValue: defaults.get(symbol.name),
        doc: ts.displayPartsToString(symbol.getDocumentationComment(checker)),
        control: controlFor(type, declaration),
      }
    })

    return {
      component: target.name,
      specifier: target.specifier,
      props,
      attributes: target.attributes,
      demoTakesProps: demo.parameters.length > 0,
      usage: demo.getText(source).replace(/^export /, ''),
      dataTypes: rowTypes(source, target.attributes),
    }
  }

  // The element worth documenting: a component imported from this table's own
  // folder, preferring `*Table` and then the one the demo passes the most to.
  function findTarget(source, demo) {
    const imports = relativeImports(source)
    const found = []
    const visit = (node) => {
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const name = node.tagName.getText(source)
        if (imports.has(name)) found.push({ name, node })
      }
      ts.forEachChild(node, visit)
    }
    visit(demo)
    const score = ({ name, node }) =>
      (/Table$|Demo$/.test(name) ? 100 : 0) + node.attributes.properties.length
    const best = found.sort((a, b) => score(b) - score(a))[0]
    if (!best) return null

    let symbol = checker.getSymbolAtLocation(best.node.tagName)
    if (symbol.flags & ts.SymbolFlags.Alias) {
      symbol = checker.getAliasedSymbol(symbol)
    }
    return {
      name: best.name,
      specifier: imports.get(best.name),
      declaration: symbol.valueDeclaration,
      attributes: sampleValues(source, best.node),
    }
  }

  // Values a story can preset on a control: literals, and constants it can
  // import. State held by the demo is left alone so the demo keeps working.
  function sampleValues(source, element) {
    const imports = relativeImports(source)
    const values = new Map()
    for (const attribute of element.attributes.properties) {
      if (!ts.isJsxAttribute(attribute)) continue
      const name = attribute.name.getText(source)
      const init = attribute.initializer
      if (!init) values.set(name, { literal: 'true' })
      else if (ts.isStringLiteral(init)) {
        values.set(name, { literal: JSON.stringify(init.text) })
      } else if (init.expression) {
        const expression = init.expression
        if (isLiteral(expression)) {
          values.set(name, { literal: expression.getText(source) })
        } else if (ts.isIdentifier(expression)) {
          const id = expression.text
          if (imports.has(id)) {
            values.set(name, { id, specifier: imports.get(id) })
          } else if (isExportedConst(source, id)) {
            values.set(name, { id, specifier: null })
          } else if (isTopLevelConst(source, id)) {
            values.set(name, { unexported: id })
          }
        }
      }
    }
    return values
  }

  function controlFor(type, location, depth = 0) {
    const parts = (type.isUnion() ? type.types : [type]).filter(
      (t) => !(t.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)),
    )
    const all = (flag) => parts.every((t) => t.flags & flag)
    if (all(ts.TypeFlags.BooleanLike)) return { type: 'boolean' }
    if (all(ts.TypeFlags.NumberLike) && parts.length === 1) {
      return { type: 'number' }
    }
    if (parts.every((t) => t.isStringLiteral())) {
      return { type: 'select', options: parts.map((t) => t.value) }
    }
    if (all(ts.TypeFlags.StringLike)) return { type: 'text' }
    return parts.every((t) => isJson(t, location, depth))
      ? { type: 'object' }
      : false
  }

  // Can the value be typed into a JSON editor? Functions, elements and class
  // instances can't.
  function isJson(type, location, depth) {
    const flags = ts.TypeFlags
    if (
      type.flags &
      (flags.StringLike | flags.NumberLike | flags.BooleanLike)
    ) {
      return true
    }
    if (type.flags & (flags.Null | flags.Undefined | flags.TypeParameter)) {
      return true
    }
    if (type.isUnion()) {
      return type.types.every((t) => isJson(t, location, depth))
    }
    if (type.getCallSignatures().length) return false
    const name = type.getSymbol()?.name
    if (name === 'Date') return true
    if (['Element', 'ReactElement', 'Map', 'Set', 'Error'].includes(name)) {
      return false
    }
    if (depth > 4) return true
    if (checker.isArrayType(type) || checker.isTupleType(type)) {
      return checker
        .getTypeArguments(type)
        .every((t) => isJson(t, location, depth + 1))
    }
    return checker
      .getPropertiesOfType(type)
      .every((symbol) =>
        isJson(
          checker.getTypeOfSymbolAtLocation(symbol, location),
          location,
          depth + 1,
        ),
      )
  }

  // Source of the row types behind the sample data, for the "Data shape" docs.
  function rowTypes(source, attributes) {
    const out = new Map()
    const add = (type) => {
      const node = (type.aliasSymbol ?? type.getSymbol())?.declarations?.[0]
      if (!node || out.size >= 3) return
      if (
        !ts.isTypeAliasDeclaration(node) &&
        !ts.isInterfaceDeclaration(node)
      ) {
        return
      }
      const file = node.getSourceFile().fileName
      if (!file.startsWith(resolve('src/components'))) return
      if (/Props$/.test(node.name.text)) return
      out.set(node.name.text, node.getText().replace(/^export /, ''))
    }
    for (const value of attributes.values()) {
      if (!value.id) continue
      const symbol = findSymbol(source, value)
      if (!symbol) continue
      const type = checker.getTypeOfSymbolAtLocation(
        symbol,
        symbol.valueDeclaration,
      )
      const item = checker.isArrayType(type)
        ? checker.getTypeArguments(type)[0]
        : type
      add(item)
    }
    return [...out.values()]
  }

  function findSymbol(demoSource, { id, specifier }) {
    const file = specifier
      ? resolveSpecifier(demoSource.fileName, specifier)
      : demoSource.fileName
    const source = file && program.getSourceFile(file)
    const symbol = source && checker.getSymbolAtLocation(source)
    return symbol?.exports?.get(id)?.valueDeclaration
      ? symbol.exports.get(id)
      : null
  }
}

export function resolveSpecifier(from, specifier) {
  const base = resolve(from, '..', specifier)
  return ['.tsx', '.ts', '/index.tsx', '/index.ts']
    .map((ext) => base + ext)
    .find((file) => existsSync(file))
}

function relativeImports(source) {
  const imports = new Map()
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement)) continue
    const specifier = statement.moduleSpecifier.text
    if (!specifier.startsWith('.')) continue
    const named = statement.importClause?.namedBindings
    if (!named || !ts.isNamedImports(named)) continue
    for (const element of named.elements) {
      if (!element.isTypeOnly) imports.set(element.name.text, specifier)
    }
  }
  return imports
}

function findDeclaration(source, name) {
  return source.statements.find(
    (s) => ts.isFunctionDeclaration(s) && s.name?.text === name,
  )
}

function constStatement(source, name) {
  return source.statements.find(
    (s) =>
      ts.isVariableStatement(s) &&
      s.declarationList.declarations.some(
        (d) => d.name.getText(source) === name,
      ),
  )
}

const isTopLevelConst = (source, name) => Boolean(constStatement(source, name))

const isExportedConst = (source, name) =>
  Boolean(
    constStatement(source, name)?.modifiers?.some(
      (m) => m.kind === ts.SyntaxKind.ExportKeyword,
    ),
  )

function isLiteral(node) {
  if (ts.isStringLiteral(node) || ts.isNumericLiteral(node)) return true
  if (
    node.kind === ts.SyntaxKind.TrueKeyword ||
    node.kind === ts.SyntaxKind.FalseKeyword
  ) {
    return true
  }
  if (ts.isArrayLiteralExpression(node)) return node.elements.every(isLiteral)
  if (ts.isObjectLiteralExpression(node)) {
    return node.properties.every(
      (p) => ts.isPropertyAssignment(p) && isLiteral(p.initializer),
    )
  }
  return false
}

function destructuringDefaults(declaration) {
  const defaults = new Map()
  const binding = declaration.parameters?.[0]?.name
  if (binding && ts.isObjectBindingPattern(binding)) {
    for (const element of binding.elements) {
      if (element.initializer) {
        defaults.set(
          (element.propertyName ?? element.name).getText(),
          element.initializer.getText().replace(/\s+/g, ' '),
        )
      }
    }
  }
  return defaults
}
