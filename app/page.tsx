import HeroAnimation from "./hero-animation";
import AmbientMotion from "./ambient-motion";
import WordCycle from "./components/word-cycle";

const specialists = [
  { name: "Maya Chen", role: "Brand strategist", area: "Marketing", initials: "MC", color: "peach", icon: "✳" },
  { name: "Theo Brooks", role: "Research analyst", area: "Research", initials: "TB", color: "blue", icon: "↗" },
  { name: "Ari Okafor", role: "Copywriter", area: "Writing", initials: "AO", color: "lilac", icon: "Aa" },
  { name: "Nina Patel", role: "Product designer", area: "Design", initials: "NP", color: "lime", icon: "◈" },
  { name: "Leo Martin", role: "Growth planner", area: "Business", initials: "LM", color: "yellow", icon: "↗" },
  { name: "Sam Rivera", role: "Career coach", area: "People", initials: "SR", color: "rose", icon: "✳" },
  { name: "Jules Kim", role: "Data scientist", area: "Technology", initials: "JK", color: "mint", icon: "⌘" },
  { name: "Ivy Wilson", role: "Learning guide", area: "Education", initials: "IW", color: "sky", icon: "✦" },
];

const areas = [
  { n: "01", title: "Marketing", sub: "Find your next big idea", icon: "✳", count: "08 specialists" },
  { n: "02", title: "Writing", sub: "Make every word work", icon: "Aa", count: "12 specialists" },
  { n: "03", title: "Business", sub: "Build what’s next", icon: "↗", count: "06 specialists" },
  { n: "04", title: "Design", sub: "Think it. Shape it.", icon: "◈", count: "09 specialists" },
  { n: "05", title: "Research", sub: "Get closer to the facts", icon: "⌕", count: "07 specialists" },
  { n: "06", title: "Technology", sub: "Make tech make sense", icon: "⌘", count: "10 specialists" },
];

function Mark({ small = false }: { small?: boolean }) {
  return <span className={`brand-mark ${small ? "brand-mark-small" : ""}`} aria-hidden="true"><i /><i /><i /><i /></span>;
}

export default function Home() {
  return (
    <main>
      <AmbientMotion />
      <nav className="nav wrap">
        <a className="wordmark" href="#top" aria-label="AIgency home"><Mark /><span>AI<span className="wordmark-orange">gency</span></span></a>
        <div className="nav-links"><a href="#specialists">Specialists</a><a href="#how">How it works</a><a href="#plans">Plans</a></div>
        <div className="nav-actions"><a className="nav-signin" href="/signin">Sign in</a><a className="button button-small" href="/signup">Create account <span>↗</span></a></div>
        <a className="mobile-cta" href="/signup">Get started ↗</a>
      </nav>

      <section className="hero wrap" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot" /> YOUR ON-DEMAND EXPERT TEAM <span className="eyebrow-rule" /></div>
          <h1>A team of<br /><span className="orange-text">AI <WordCycle /></span><br />working for you<span className="hero-period">.</span></h1>
          <p className="hero-desc">Big ideas deserve more than one point of view. Meet your new team of specialists, ready to help you make your next move.</p>
          <div className="hero-actions"><a className="button" href="#specialists">Get started <span>↗</span></a><a className="text-link" href="#areas">Meet specialists <span>↓</span></a></div>
          <div className="hero-proof"><div className="avatar-stack"><span>MC</span><span>AO</span><span>TB</span><span>NP</span></div><span>Good ideas start with<br /><strong>the right conversation.</strong></span></div>
        </div>
        <HeroAnimation />
        <div className="hero-bottom"><span>01 / 04</span><span className="hero-bottom-line"/><span>MEET YOUR PEOPLE</span><a href="#features">SCROLL TO EXPLORE ↓</a></div>
      </section>

      <section className="features-section" id="features"><div className="wrap feature-grid">
        <article className="feature-card"><span className="feature-number">01 / BUILT AROUND YOU</span><span className="feature-symbol symbol-orange">✳</span><h3>Not one-size-fits-all.</h3><p>Every specialist has a point of view, a craft, and a knack for helping you get somewhere.</p><div className="feature-foot"><span>YOUR TEAM, YOUR CALL</span><span>↗</span></div></article>
        <article className="feature-card feature-card-raised"><span className="feature-number">02 / ALWAYS IN YOUR CORNER</span><span className="feature-symbol symbol-cream">↗</span><h3>Here when it clicks.</h3><p>Pick up where you left off. Your conversations and good thinking stay right here.</p><div className="feature-foot"><span>NO STARTING OVER</span><span>↗</span></div></article>
        <article className="feature-card"><span className="feature-number">03 / MADE TO MAKE</span><span className="feature-symbol symbol-purple">✦</span><h3>From thought to done.</h3><p>Turn the messy middle into a clear plan, a first draft, or a finished idea.</p><div className="feature-foot"><span>LET’S MAKE PROGRESS</span><span>↗</span></div></article>
      </div></section>

      <section className="section areas-section wrap" id="areas">
        <div className="section-heading"><div><div className="eyebrow dark-eyebrow"><span className="tiny-cross">✳</span> A LITTLE EXPERTISE GOES A LONG WAY</div><h2>A team for every<br /><span className="heading-accent">area.</span></h2></div><div className="section-intro"><p>One place, several teams. Pick an area and meet the people in it.</p><a href="#specialists" className="text-link dark-link">Explore all areas <span>↗</span></a></div></div>
        <div className="area-grid mobile-carousel" role="region" aria-label="Explore specialist areas" tabIndex={0}>{areas.map((area) => <a className="area-card" href="#specialists" key={area.n}><div className="area-card-top"><span>{area.n} — AREA</span><span className="area-arrow">↗</span></div><div className="area-icon">{area.icon}</div><h3>{area.title}</h3><p>{area.sub}</p><div className="area-card-foot"><span>{area.count}</span><span>Explore <b>↗</b></span></div></a>)}</div>
        <div className="areas-foot"><span>GOOD WORK STARTS WITH A GOOD MATCH.</span><a href="#specialists">Find your specialist <span>↗</span></a></div>
      </section>

      <section className="specialists-section" id="specialists"><div className="wrap"><div className="section-heading specialists-heading"><div><div className="eyebrow"><span className="live-dot" /> YOUR NEXT GREAT COLLABORATOR</div><h2>Choose your<br /><span className="orange-text">specialist.</span></h2></div><div className="section-intro"><p>Each specialist masters one area. Start a conversation in seconds.</p><div className="filter-pills"><span className="filter-active">All people <b>52</b></span><span>Most popular</span><span>Recently added</span></div></div></div>
        <div className="specialist-grid mobile-carousel" role="region" aria-label="Browse AI specialists" tabIndex={0}>{specialists.map((person, i) => <article className="person-card" key={person.name}><div className={`person-portrait portrait-${person.color}`}><div className={`portrait-avatar avatar-${i + 1}`}><span>{person.initials}</span></div><span className="portrait-index">NO. {String(i + 1).padStart(2, "0")}</span><span className="portrait-symbol">{person.icon}</span></div><div className="person-meta"><div><h3>{person.name}</h3><p>{person.role}</p></div><a href="#how" aria-label={`Meet ${person.name}`}>↗</a></div><div className="person-area"><span>{person.area}</span><span>AVAILABLE NOW <i /></span></div></article>)}</div>
        <div className="specialists-bottom"><span>8 OF 52 SPECIALISTS</span><a className="button button-outline" href="#plans">Meet the whole team <span>↗</span></a><span>MORE GOOD PEOPLE, JUST A SCROLL AWAY</span></div></div></section>


      <section className="how-section" id="how"><div className="wrap"><div className="section-heading how-heading"><div><div className="eyebrow"><span className="live-dot"/> GOOD THINGS, THREE STEPS AWAY</div><h2>Simple in.<br /><span className="orange-text">Good out.</span></h2></div><div className="section-intro"><p>Less figuring out how to begin. More getting to the good part.</p></div></div><div className="steps-grid mobile-carousel" role="region" aria-label="How it works" tabIndex={0}><article className="step-card"><div className="step-top"><span>01</span><span>THE FIRST HELLO</span></div><div className="step-icon step-icon-orange">↗</div><h3>Choose a specialist</h3><p>Browse the areas and find who understands your challenge.</p><span className="step-connector">→</span></article><article className="step-card"><div className="step-top"><span>02</span><span>THE GOOD BACK AND FORTH</span></div><div className="step-icon step-icon-light">✳</div><h3>Talk naturally</h3><p>Ask for copy, analyses, plans and images as you would a professional.</p><span className="step-connector">→</span></article><article className="step-card"><div className="step-top"><span>03</span><span>THE PART THAT MOVES</span></div><div className="step-icon step-icon-purple">✦</div><h3>Get results</h3><p>Copy, download and use them. Come back any time: the conversation is saved.</p><span className="step-check">✓</span></article></div></div></section>

      <section className="plans-section wrap" id="plans"><div className="plans-head"><div><div className="eyebrow dark-eyebrow"><span className="tiny-cross">✳</span> A LITTLE ROOM TO THINK BIG</div><h2>Simple <span className="heading-accent">plans.</span></h2><p>Credits every cycle, renewed automatically.</p></div><div className="billing-toggle"><span className="billing-selected">Monthly</span><span>Yearly <b>SAVE 20%</b></span></div></div><div className="plans-grid mobile-carousel" role="region" aria-label="Available plans" tabIndex={0}><article className="plan-card"><div className="plan-label">A GOOD PLACE TO BEGIN</div><h3>Starter</h3><p className="plan-desc">For the curious and the just-getting-started.</p><div className="plan-price"><strong>$0</strong><span>/ forever</span></div><a className="plan-button plan-button-light" href="#top">Get started <span>↗</span></a><div className="plan-includes">A LITTLE OF EVERYTHING</div><ul><li>✳ 30 credits every month</li><li>✳ Meet specialists in every area</li><li>✳ Saved conversations</li><li>✳ Ready-to-use responses</li></ul></article><article className="plan-card plan-card-featured"><div className="popular-ribbon">THE ONE PEOPLE LOVE ↗</div><div className="plan-label">FOR YOUR NEXT BIG THING</div><h3>Plus</h3><p className="plan-desc">For the people who like where this is going.</p><div className="plan-price"><strong>$19</strong><span>/ month</span></div><a className="plan-button plan-button-orange" href="#top">Try Plus <span>↗</span></a><div className="plan-includes">EVERYTHING YOU NEED TO GO FURTHER</div><ul><li>✳ 500 credits every month</li><li>✳ Every specialist, every area</li><li>✳ Keep every conversation</li><li>✳ Priority access to new people</li><li>✳ Use the good stuff, anywhere</li></ul></article><article className="plan-card"><div className="plan-label">BRING YOUR WHOLE CREW</div><h3>Team</h3><p className="plan-desc">For good ideas that are better shared.</p><div className="plan-price"><strong>$49</strong><span>/ month</span></div><a className="plan-button plan-button-light" href="#top">Meet Team <span>↗</span></a><div className="plan-includes">MADE FOR WORKING TOGETHER</div><ul><li>✳ 1,500 shared credits monthly</li><li>✳ Up to 5 seats</li><li>✳ All specialists and areas</li><li>✳ Shared conversation history</li></ul></article></div><div className="plans-foot"><span>NOT SURE YET? THAT’S OKAY.</span><a href="#specialists">Meet a specialist first <span>↗</span></a><span>NO LONG TERM COMMITMENT. JUST GOOD CONVERSATIONS.</span></div></section>

      <section className="closing-cta"><div className="wrap closing-inner"><div className="closing-mark"><Mark /></div><div className="eyebrow"><span className="live-dot"/> THIS COULD BE THE START OF SOMETHING</div><h2>Your next good idea<br />is <span>in good hands.</span></h2><a className="button button-dark" href="#specialists">Meet your team <span>↗</span></a><div className="closing-orbit closing-orbit-one"/><div className="closing-orbit closing-orbit-two"/><span className="closing-star">✳</span></div></section>
      <footer className="footer"><div className="wrap"><div className="footer-main"><div className="footer-brand"><a className="wordmark" href="#top"><Mark /><span>ai<span className="wordmark-orange">gency</span></span></a><p>A little expertise goes<br/>a long way.</p></div><div className="footer-col"><span>FIND YOUR PEOPLE</span><a href="#areas">Explore areas</a><a href="#specialists">Meet the team</a><a href="#how">How it works</a></div><div className="footer-col"><span>THE DETAILS</span><a href="#how">How it works</a><a href="#plans">Plans & credits</a><a href="/signin">Sign in</a></div><div className="footer-signup"><span>GOOD THINGS, OCCASIONALLY.</span><p>Notes, ideas, and a little inspiration for your inbox.</p><div className="email-field"><span>Your email address</span><button aria-label="Subscribe">↗</button></div></div></div><div className="footer-bottom"><span>© 2025 AGENCY. MADE FOR WHAT’S NEXT.</span><div><a href="#privacy">PRIVACY</a><a href="#terms">TERMS</a><a href="#top">BACK TO TOP ↑</a></div><span>THOUGHTFUL BY DESIGN <b>✳</b></span></div></div></footer>
    </main>
  );
}
