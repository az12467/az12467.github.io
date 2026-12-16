/* =====================================================================
   site.config.js: everything on your desktop lives here.
   Edit the text, swap the images, add or remove windows. No build step:
   save and refresh index.html. See README.md for every option.
   ===================================================================== */
window.SITE = {
  title: 'Your Name · Desktop',
  wallpaper: 'assets/wallpapers/aurora.webp',          // also: calm.webp, 7-aero-default.jpg, or your own image
  owner: {name: 'Your Name', tagline: 'Engineering student · uOttawa', icon: 'user'},
  hint: {text: 'Click any icon to explore', icon: 'help'},
  openOnLoad: 'welcome',                               // window to open first (or null). Links like index.html#open=resume work too.

  // Taskbar: apps pinned next to the start orb, and small tray icons (links) beside the clock
  pinned: ['welcome', 'projects', 'resume', 'contact'],
  tray: [
    {icon: 'globe', title: 'GitHub', href: 'https://github.com/your-username'},
    {icon: 'mail', title: 'Email me', href: 'mailto:you@example.com'},
  ],
  startMenu: {
    programs: ['welcome', 'about', 'projects', 'photography', 'tray', 'tray-demo', 'rocket-ring', 'resume', 'notes'],
    places: ['contact', 'skills', 'recycle', {label: 'GitHub', icon: 'globe', href: 'https://github.com/your-username'}],
    footer: 'Built on a Windows 7 Aero theme',
  },

  // Right-hand gadgets: clock, stats, sticky, photo, html. `open` makes a gadget clickable.
  gadgets: [
    {type: 'clock', subtitle: 'Ottawa, ON'},
    {type: 'stats', title: 'At a glance', open: 'projects', items: [['3', 'projects'], ['GNG2101', 'latest course'], ['0.40 m', 'tray reach'], ['1', 'switch to run it']]},
    {type: 'sticky', title: 'Currently', open: 'tray', items: [['Building', 'a switch-adapted serving tray for Bethany Children\'s Health Center.'], ['Learning', 'Arduino motor control and 3D-printed mechanisms.']]},
  ],

  // Self-running tour after people stop touching it (great for a booth monitor). Set to null to turn off.
  tour: {
    idleSeconds: 60,
    autoExplore: true,                                 // starting state of the taskbar's Auto explore switch
    banner: 'Auto explore · click anywhere to take over',
    speed: 1,                                          // multiply every wait (0.5 = twice as fast)
    steps: [{open: 'welcome', wait: 2.5}, {open: 'about', wait: 3}, {open: 'projects', wait: 2}, {open: 'tray-demo'}, {open: 'tray-renders', wait: 4.5}, {open: 'rocket-ring'}, {open: 'photography'}, {open: 'resume', wait: 3}, {open: 'contact', wait: 2.5}],
  },
  kiosk: {fullscreenOnFirstClick: false, keepAwake: false},   // set both true for an exhibit screen

  /* ------------------------------------------------------------------
     Windows. Each key is an id. Common fields:
       title, label (desktop name), icon (name in assets/icons or a path), w, h,
       desktop:false (hide from desktop), badge:true (green "new" dot), maximized:true
     type is one of: welcome, document, notepad, gallery, folder, contacts, system, list, dialog, iframe, html, link
     ------------------------------------------------------------------ */
  apps: {
    welcome: {
      type: 'welcome', title: 'Welcome', icon: 'welcome', w: 1000, h: 520,
      image: 'assets/images/avatar.png', roundImage: true,
      eyebrow: 'Portfolio · 2026', heading: 'Hi, I\'m Your Name', lede: 'I design and build things that move. Have a look around.',
      buttons: [
        {label: 'See my projects', icon: 'folder-star', open: 'projects', primary: true},
        {label: 'Read my résumé', icon: 'wordpad', open: 'resume'},
        {label: 'Get in touch', icon: 'messenger', open: 'contact'},
      ],
      footer: {icon: 'info', text: 'Tip: drag windows by their title bar, or use the start orb.'},
    },

    about: {
      type: 'document', title: 'About Me.rtf - WordPad', label: 'About Me', icon: 'wordpad', w: 820, h: 600,
      html: `
        <h2>About me</h2>
        <p>Write a few sentences about who you are, what you study and what you like to build. This window is plain HTML, so you can add <b>bold</b>, links and images.</p>
        <div class="cards">
          <div class="cardrow fj-glass fj-highlight"><img class="ico" src="assets/icons/user-briefcase.png" alt=""><div><div class="k">Studying</div><div class="v">Your program, University</div></div></div>
          <div class="cardrow fj-glass fj-highlight"><img class="ico" src="assets/icons/globe.png" alt=""><div><div class="k">Based in</div><div class="v">Your city</div></div></div>
          <div class="cardrow fj-glass fj-highlight"><img class="ico" src="assets/icons/bulb.png" alt=""><div><div class="k">Interests</div><div class="v">Mechanisms, accessibility, design</div></div></div>
          <div class="cardrow fj-glass fj-highlight"><img class="ico" src="assets/icons/folder-star.png" alt=""><div><div class="k">Latest project</div><div class="v"><a href="#" data-open="tray">Switch-adapted serving tray</a></div></div></div>
        </div>
        <h3>What I'm looking for</h3>
        <p>Internships, co-op terms or projects. Say what you'd love to work on next.</p>`,
    },

    projects: {
      type: 'folder', title: 'Projects', icon: 'folder-star', w: 940, h: 560, path: 'Libraries ▸ Documents ▸ Projects',
      sidebar: [{label: 'Favorites', icon: 'star'}, {label: 'Projects', icon: 'folder-star', open: 'projects'}, {label: 'Serving tray photos', icon: 'folder-pictures', open: 'tray-photos'}, {label: 'Résumé', icon: 'wordpad', open: 'resume'}],
      details: '<b>Projects</b><br>Click a project to open it.',
      items: [
        {name: 'Serving Tray', thumb: 'assets/projects/serving-tray/iso.webp', open: 'tray', note: 'GNG2101 · a one-switch lift-and-slide serving tray.'},
        {name: 'Live Demo', icon: 'media-player', open: 'tray-demo', note: 'Press the switch and watch the tray move.'},
        {name: 'CAD Renders', icon: 'library-pictures', open: 'tray-renders'},
        {name: 'Prototype Photos', icon: 'folder-pictures', open: 'tray-photos'},
        {name: 'Retention Ring 3D', icon: 'gears', open: 'rocket-ring', note: 'Rocketry · spin the real CAD part in 3D.'},
        {name: 'Photography', icon: 'camera', open: 'photography', note: 'Candid photos of people, in Cover Flow.'},
        {name: 'Next project', icon: 'folder', note: 'Add your next project here.'},
        {name: 'Code on GitHub', icon: 'globe', href: 'https://github.com/your-username'},
      ],
    },

    /* ---- sample project: the GNG2101 serving tray ---- */
    tray: {
      type: 'document', title: 'Serving Tray.rtf - WordPad', label: 'Serving Tray', icon: 'document', desktop: false, w: 900, h: 640,
      html: `
        <h2>Switch-Adapted Serving Tray</h2>
        <p><b>GNG2101 · University of Ottawa · Design Bureau B1.4.</b> Bethany Children's Health Center's Pathways program teaches youth and adults with disabilities food-service job skills. We built a serving tray users can run on their own with a single accessibility switch: it lifts to clear the counter, then slides forward to the person being served.</p>
        <p><a href="#" data-open="tray-demo">Try the live demo</a> · <a href="#" data-open="tray-renders">See the CAD renders</a> · <a href="#" data-open="tray-photos">Prototype photos</a></p>
        <div class="cards">
          <div class="cardrow fj-glass fj-highlight"><img class="ico" src="assets/icons/accessibility.png" alt=""><div><div class="k">Input</div><div class="v">One switch. Press to move, hold to change mode.</div></div></div>
          <div class="cardrow fj-glass fj-highlight"><img class="ico" src="assets/icons/sync.png" alt=""><div><div class="k">Motion</div><div class="v">0.15 m lift, 0.40 m forward</div></div></div>
          <div class="cardrow fj-glass fj-highlight"><img class="ico" src="assets/icons/ok.png" alt=""><div><div class="k">Load</div><div class="v">5 lb rated, tested to 7 kg (SF 3.0)</div></div></div>
          <div class="cardrow fj-glass fj-highlight"><img class="ico" src="assets/icons/power.png" alt=""><div><div class="k">Power</div><div class="v">12 V or less, fused, $125 budget</div></div></div>
        </div>
        <h3>How it works</h3>
        <p>Four 3D-printed scissor arms lift the platform. MGN-style printed rails carry the tray forward. DC motors turn lead screws, run by an Arduino and motor shield, and limit switches end every move.</p>
        <h3>Testing</h3>
        <div class="tl">
          <div><b>Rails, 10 lb: passed</b><span>Direct load and shear, no deformation.</span></div>
          <div><b>Scissor arms, 20 lb: passed</b><span>Weak-face load and pull, no cracks.</span></div>
          <div><b>Split arm: redesign</b><span>The glued joint failed at 50–100 g.</span></div>
          <div><b>Full lift at 7 kg: next</b><span>Then a tip check with the tray fully forward.</span></div>
        </div>
        <p>Team: Dhruv Nambiar, Mhd Aziz Haydar, Alex Zou, Matteo Nemerosky, Leonid Makarov.</p>`,
    },
    'tray-demo': Object.assign({title: 'Serving Tray · Live Demo', label: 'Live Demo', icon: 'media-player', w: 1080, h: 600, badge: true}, window.ServingTray && window.ServingTray.demoApp),
    'rocket-ring': Object.assign({title: 'Retention Ring - 3D Viewer', label: 'Rocket Ring 3D', icon: 'gears', w: 1080, h: 620, badge: true}, window.RocketRing && window.RocketRing.app),
    photography: Object.assign({title: 'Photography - Cover Flow', label: 'Photography', icon: 'camera', w: 1120, h: 660, badge: true}, window.CoverFlow && window.CoverFlow.app),
    'tray-renders': {
      type: 'gallery', title: 'CAD Renders - Windows Photo Viewer', label: 'CAD Renders', icon: 'library-pictures', w: 960, h: 650, autoplay: true, desktop: false,
      images: [
        {src: 'assets/projects/serving-tray/iso.webp', caption: 'Isometric view'},
        {src: 'assets/projects/serving-tray/side.webp', caption: 'Side view: scissor arms'},
        {src: 'assets/projects/serving-tray/front.webp', caption: 'Front view: rail and carriage'},
        {src: 'assets/projects/serving-tray/top.webp', caption: 'Top view: drive layout'},
      ],
    },
    'tray-photos': {
      type: 'folder', title: 'Prototype 1', icon: 'folder-pictures', w: 940, h: 560, desktop: false, path: 'Libraries ▸ Pictures ▸ Serving Tray ▸ Prototype 1',
      sidebar: [{label: 'Projects', icon: 'folder-star', open: 'projects'}, {label: 'Prototype 1', icon: 'folder-pictures', open: 'tray-photos'}, {label: 'CAD Renders', icon: 'library-pictures', open: 'tray-renders'}],
      details: '<b>5 items</b><br>Click a photo to open it in Photo Viewer.',
      items: [
        {name: 'scale_model.jpg', image: 'assets/projects/serving-tray/scale.webp', caption: 'Scale prototype'},
        {name: 'components.jpg', image: 'assets/projects/serving-tray/parts.webp', caption: 'Components to scale'},
        {name: 'scissor_arms.jpg', image: 'assets/projects/serving-tray/arms.webp', caption: 'Scissor lift arms'},
        {name: 'single_arm.jpg', image: 'assets/projects/serving-tray/arm.webp', caption: 'Printed arm'},
        {name: 'rail_test.jpg', image: 'assets/projects/serving-tray/rail.webp', caption: 'Rail under test'},
      ],
    },

    resume: {
      type: 'document', title: 'Resume.rtf - WordPad', label: 'Résumé', icon: 'library-docs', w: 860, h: 640,
      html: `
        <h2>Your Name</h2>
        <p>Engineering student · <a href="mailto:you@example.com">you@example.com</a> · <a href="assets/resume.pdf" target="_blank">Download PDF</a></p>
        <h3>Education</h3>
        <div class="tl"><div><b>B.A.Sc., Your Program</b><span>University of Ottawa · 2024 to present</span></div></div>
        <h3>Projects</h3>
        <div class="tl">
          <div><b>Switch-Adapted Serving Tray</b><span>GNG2101 · scissor lift and lead-screw rail run by one accessibility switch</span></div>
          <div><b>Project two</b><span>One line about what you built and what it does</span></div>
        </div>
        <h3>Experience</h3>
        <div class="tl"><div><b>Role, Company</b><span>Dates · what you did, in one line</span></div></div>
        <h3>Skills</h3>
        <ul><li>CAD, 3D printing, prototyping</li><li>Arduino, C++</li><li>Add your own</li></ul>`,
    },

    contact: {
      type: 'contacts', title: 'Messenger · Contact', label: 'Contact', icon: 'messenger', w: 420, h: 560,
      heading: 'Your Name', sub: 'Online · usually replies within a day', headIcon: 'messenger',
      groups: [
        {name: 'Reach me', people: [
          {name: 'Email', status: 'you@example.com', icon: 'mail', href: 'mailto:you@example.com'},
          {name: 'LinkedIn', status: 'linkedin.com/in/your-name', icon: 'contacts', href: 'https://www.linkedin.com/in/your-name'},
          {name: 'GitHub', status: 'github.com/your-username', icon: 'globe', href: 'https://github.com/your-username'},
        ]},
        {name: 'Serving tray team', people: [
          {name: 'Design Bureau B1.4', status: 'GNG2101 · uOttawa', icon: 'contacts', open: 'tray', online: false},
        ]},
      ],
    },

    notes: {
      type: 'notepad', title: 'hello.ino - Notepad', label: 'hello.ino', icon: 'notepad', w: 720, h: 520, walk: [1, 8], status: 'Arduino',
      html: `<span class="c">// Any code or text you like. Use type: 'notepad' with text: '...' for plain text.</span>
<span class="k">void</span> <span class="f">setup</span>() {
  <span class="f">Serial</span>.begin(<span class="n">9600</span>);
}

<span class="k">void</span> <span class="f">loop</span>() {
  <span class="f">Serial</span>.println(<span class="s">"Thanks for visiting!"</span>);
  <span class="f">delay</span>(<span class="n">1000</span>);
}`,
    },

    skills: {
      type: 'system', title: 'System · Skills', label: 'Skills', icon: 'computer', w: 760, h: 520,
      heading: 'View basic information about Your Name',
      score: {title: 'Rating', value: '7.9', label: 'Experience index', note: 'Determined by coffee intake.'},
      sections: [
        {title: 'Hardware', rows: [['CAD:', 'SolidWorks, Onshape'], ['Fabrication:', '3D printing, laser cutting'], ['Electronics:', 'Arduino, motor drivers, limit switches']]},
        {title: 'Software', rows: [['Languages:', 'C++, Python, JavaScript'], ['Tools:', 'Git, VS Code']]},
      ],
    },

    recycle: {
      type: 'list', title: 'Recycle Bin', icon: 'recycle-full', w: 640, h: 300,
      columns: ['', 'Name', 'Reason deleted'],
      items: [{icon: 'warning', name: 'split_arm_v1', sub: 'Printed scissor arm, glued joint', detail: 'Failed at 50–100 g', open: 'recycle-msg'}],
    },
    'recycle-msg': {
      type: 'dialog', title: 'Recycle Bin', icon: 'warning', w: 470, h: 210, desktop: false,
      html: '<b>split_arm_v1 can\'t be restored.</b><br>The glued joint failed at 50–100 g. It\'s being replaced with a stronger connection.',
    },

    explore: {type: 'tour', label: 'Auto Explore', icon: 'play'},   // desktop icon that starts the tour
    github: {type: 'link', label: 'GitHub', icon: 'ie', href: 'https://github.com/your-username'},
  },
};
