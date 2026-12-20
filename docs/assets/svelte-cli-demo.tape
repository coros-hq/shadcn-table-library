# Terminal part of the shad-table Svelte demo, recorded with VHS
# (https://github.com/charmbracelet/vhs). Run it through
# record-svelte-cli-demo.sh, which prepares ./my-svelte-app first.
#
# Everything on screen is real output from `npx shad-table@latest`.
# `Hide` / `Show` only skip the waiting time while installs run. A failed
# step never gets past a `Wait`, and the last screen before `Show` keeps any
# error text, so nothing is silently dropped.

Output term.mp4
Output term.txt

Set Shell "bash"
Set Width 1000
Set Height 600
Set FontSize 18
Set Padding 24
Set Theme "Catppuccin Mocha"
Set TypingSpeed 60ms
Set Framerate 15
Set WaitTimeout 10m

# Clean prompt, project folder, no browser tab or telemetry from Storybook.
Hide
Type 'export PS1="$ " BROWSER=none STORYBOOK_DISABLE_TELEMETRY=1' Enter
Type "cd my-svelte-app && clear" Enter
Show

# 1. Add a table to a Svelte project that has no Storybook.
Sleep 1s
Type "npx shad-table@latest add data-table"
Sleep 500ms
Enter
Sleep 3s

# shadcn-svelte installs the table into src/lib/components/tables/data-table/
Hide
Wait+Screen /no Storybook/
Show
Sleep 2s

# 2. Answer the prompt: set up Storybook and add a story.
Type "y"
Sleep 500ms
Enter
Sleep 3s

Hide
Wait+Screen /Start it with/
Show
Sleep 2s

# 3. Start Storybook. The script it added is only given flags that keep the
#    demo quiet (no browser tab, localhost only); the output stays real.
Hide
Type 'npm pkg set scripts.storybook="storybook dev -p 6006 --host localhost --no-open --ci"' Enter
Sleep 1s
Type "clear" Enter
Show
Sleep 500ms
Type "npm run storybook"
Sleep 500ms
Enter
Wait+Screen /started/
Sleep 1500ms
