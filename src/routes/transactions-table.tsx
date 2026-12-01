import { createFileRoute } from '@tanstack/react-router'
import { TransactionsTablePage } from '#/components/transactions/transactions-table-page'

export const Route = createFileRoute('/transactions-table')({
  head: () => ({
    meta: [
      { title: 'Shadcn Table for Bank Transactions — ShadTable' },
      {
        name: 'description',
        content:
          'A bank statement table for shadcn/ui and TanStack Table: rows grouped by day, debit and credit columns, a running balance and pending states.',
      },
      {
        property: 'og:title',
        content: 'Shadcn Table for Bank Transactions — ShadTable',
      },
      {
        property: 'og:description',
        content:
          'Transactions grouped by date with a running balance, debit and credit columns, and pending vs. cleared states.',
      },
      {
        'script:ld+json': {
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name: 'Bank Transactions Table',
          description:
            'A bank statement table with day groups, debit and credit columns, a running balance and pending transactions.',
          codeRepository: 'https://github.com/coros-hq/shadcn-table-library',
          programmingLanguage: 'TypeScript',
          url: 'https://www.shad-table.dev/transactions-table',
          isAccessibleForFree: true,
          author: {
            '@type': 'Organization',
            name: 'coros-hq',
            url: 'https://github.com/coros-hq',
          },
        },
      },
    ],
    links: [
      {
        rel: 'canonical',
        href: 'https://www.shad-table.dev/transactions-table',
      },
    ],
  }),
  component: TransactionsTablePage,
})
