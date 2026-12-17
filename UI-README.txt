FrogSwap UI V5 - performance update

Upload these five program files to the existing FrogSwap repository, keeping the paths exactly as shown:
  main.js             (root; replaces previous root main.js, not game/main.js)
  gameplay/rules.js   (rules; unchanged from UI V4)
  ui-test.html        (root; UI test entry)
  ui/interface.js     (interface, input, UI animation, optional FPS diagnostics)
  ui/interface.css    (styles, camera transition, safe-area counter)

If UI V4 is already installed, only ui-test.html, ui/interface.js and ui/interface.css need replacement.
Keep the original index.html and the V41 characters, scene and game directories intact.
Open ui-test.html on GitHub Pages. Add ?fps=1 to display the requestAnimationFrame timing meter; remove it for normal use.

Changes: fixed-blur overlay fades instead of animating blur radius; reuse frog and skin-card nodes; cache SVG strings and carousel size; coalesce drag updates with requestAnimationFrame. V4 UI layout, game rules and animation durations remain unchanged.
60 FPS is a target, not a hardware guarantee. Real V41 frog model, final skins and scene audio/music are still pending integration. Headless Chromium inline preview functional tests passed for mobile portrait and landscape. Live GitHub Pages and real-device GPU/frame pacing not tested.
