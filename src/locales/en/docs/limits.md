# What Arke won't do

I say no a lot. Many people like Arke because it is simple, so I turn down anything that would make it heavier or slower. Here is what I get asked for most, and why I decided the way I did.

## Plugins

A plugin runs inside Arke, so when it crashes, it looks as if Arke crashed. And once the interface is public, I'd have to be careful not to break other people's plugins with every change to the architecture. That is too much for one person.

If you want other programs to work with Arke, that is already possible from the outside: they can read the current folder and the selected files, or search the whole PC. The [integration guide](https://github.com/Koimsurai/Arke/blob/main/docs/integration.md) shows how.

## Replace other programs' Open and Save windows

Windows has no proper way to do this. A part of Arke would have to go into every program, which also looks suspicious to antivirus software. If I ever do it, it will be an option that is off by default. The details are in [this discussion](https://github.com/Koimsurai/Arke/discussions/1288).

## Run as administrator

A file manager stays open all day, and it's too dangerous to let it hold the highest rights all that time. When something needs them, such as a change in Program Files, Arke asks for that one action only.

## Use Windows' own context menu

Windows' menu waits until every program has answered, so the more you have installed, the slower it gets. That is exactly what I want to avoid.

You can still find other programs' items in Arke, under “More options”. Hold `Shift` while you right-click to list all of them right away, or turn that on for good in Settings › Context menu. If you only use a few, it's handier to pin them to the first level.

## Special cases for one program

If I made an exception for one program, Arke would break whenever that program changes. So everyone uses the same interface.

## A built-in browser

A browser engine is larger than all of Arke, needs a lot of memory, and has to be patched for security holes all the time.

## A setting for everything

Every new switch is one more thing for everyone to understand. I only add one when people's habits really differ and I can't find a way that suits most of them.

## Pull requests, for now

There is still a lot I want to change in the architecture and the design, so I don't take any yet. That will probably change around 1.0. Until then, what helps most is an [issue](https://github.com/Koimsurai/Arke/issues) that tells me where you got stuck. That's more useful to me than a finished solution.
