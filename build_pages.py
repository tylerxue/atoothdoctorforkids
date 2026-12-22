"""Render standalone, readable HTML pages from the shared site shell.
Run python build_pages.py after editing the common header, footer, or page content.
The output in dist can also be hosted directly on any ordinary web server.
"""
from pathlib import Path

ROOT = Path(__file__).parent / "dist"
BRAND = '<img src="assets/logo.png" width="320" height="99" alt="A Tooth Doctor for Kids — Pediatric Dentistry">'
PAGES = [
    ("index.html", "Home"),
    ("about.html", "Our doctors"),
    ("services.html", "Services"),
    ("first-visit.html", "First visit"),
    ("locations.html", "Locations"),
]
NORTH_PHONE = "(714) 596-8989"
NORTH_TEL = "tel:+17145968989"
SOUTH_PHONE = "(714) 968-8989"
SOUTH_TEL = "tel:+17149688989"
BEACH_MAP = "https://www.google.com/maps/search/?api=1&amp;query=17692+Beach+Blvd+Suite+303+Huntington+Beach+CA+92647"
BROOK_MAP = "https://www.google.com/maps/search/?api=1&amp;query=19010+Brookhurst+St+Huntington+Beach+CA+92646"

def header(current):
    links = "\n                ".join(
        f'<a href="{file}"' + (' aria-current="page"' if file == current else '') + f'>{name}</a>'
        for file, name in PAGES
    )
    return f"""<a class="skip" href="#main">Skip to content</a>
    <header class="site-header">
        <div class="topline">
            <a href="{NORTH_TEL}">North Office <b>{NORTH_PHONE}</b></a>
            <a href="{SOUTH_TEL}">South Office <b>{SOUTH_PHONE}</b></a>
        </div>
        <div class="header-inner wrap">
            <a href="index.html" class="brand" aria-label="A Tooth Doctor for Kids home">{BRAND}</a>
            <button type="button" class="nav-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="main-nav">
                <span></span><span></span><span></span>
            </button>
            <nav class="main-nav" id="main-nav" aria-label="Main navigation">
                {links}
            </nav>
            <a href="locations.html#schedule" class="button primary">Book a visit</a>
        </div>
    </header>"""

def footer():
    return f"""<footer class="site-footer">
        <div class="wrap">
            <div class="footer-grid">
                <div>
                    <a href="index.html" class="brand" aria-label="Home">{BRAND}</a>
                    <p>Pediatric dental care for growing smiles in Huntington Beach, California.</p>
                </div>
                <div>
                    <h4>Explore</h4>
                    <ul>
                        <li><a href="about.html">Our doctors</a></li>
                        <li><a href="services.html">Services</a></li>
                        <li><a href="first-visit.html">First visit</a></li>
                        <li><a href="locations.html">Locations</a></li>
                    </ul>
                </div>
                <div>
                    <h4>North Office</h4>
                    <a href="{NORTH_TEL}">{NORTH_PHONE}</a>
                    <address>17692 Beach Blvd, Suite 303<br>Huntington Beach, CA 92647</address>
                    <a href="{BEACH_MAP}" target="_blank" rel="noopener noreferrer" class="text-link">Directions</a>
                </div>
                <div>
                    <h4>South Office</h4>
                    <a href="{SOUTH_TEL}">{SOUTH_PHONE}</a>
                    <address>19010 Brookhurst St<br>Huntington Beach, CA 92646</address>
                    <a href="{BROOK_MAP}" target="_blank" rel="noopener noreferrer" class="text-link">Directions</a>
                </div>
            </div>
            <div class="footer-bottom">
                <span>© A Tooth Doctor for Kids</span>
                <a href="locations.html">Huntington Beach, CA</a>
            </div>
        </div>
    </footer>
    <div class="mobile-actions" aria-label="Quick contact">
        <a href="{NORTH_TEL}">Call North Office</a>
        <a href="{SOUTH_TEL}">Call South Office</a>
    </div>"""

def location_cards():
    return f"""<div class="location-grid">
        <article class="location-card">
            <span class="kicker">North Office</span>
            <h3>Beach Boulevard</h3>
            <address>17692 Beach Blvd, Suite 303<br>Huntington Beach, CA 92647</address>
            <p class="landmark">On Beach Boulevard between Talbert and Slater.</p>
            <div class="buttons">
                <a class="button primary" href="{NORTH_TEL}">Call {NORTH_PHONE}</a>
                <a class="button outline" target="_blank" rel="noopener noreferrer" href="{BEACH_MAP}">Get directions</a>
            </div>
        </article>
        <article class="location-card">
            <span class="kicker">South Office</span>
            <h3>Brookhurst Street</h3>
            <address>19010 Brookhurst St<br>Huntington Beach, CA 92646</address>
            <p class="landmark">Enter from Garfield at the My First Montessori shopping center.</p>
            <div class="buttons">
                <a class="button primary" href="{SOUTH_TEL}">Call {SOUTH_PHONE}</a>
                <a class="button outline" target="_blank" rel="noopener noreferrer" href="{BROOK_MAP}">Get directions</a>
            </div>
        </article>
    </div>"""

def cta():
    return """<section class="section">
        <div class="wrap callout">
            <div>
                <h2>Let's make their next visit a happy one.</h2>
                <p>Find the location that works best for your family.</p>
            </div>
            <a href="locations.html#schedule" class="button primary">Book a visit</a>
        </div>
    </section>"""

def render(file, title, content):
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="A Tooth Doctor for Kids — pediatric dentistry in Huntington Beach, California.">
    <meta name="robots" content="noindex, nofollow">
    <link rel="icon" href="assets/cartoon-tooth.png">
    <link rel="preload" href="assets/Nunito.ttf" as="font" type="font/ttf" crossorigin>
    <title>{title} | A Tooth Doctor for Kids</title>
    <link rel="stylesheet" href="styles.css">
    <script src="palette.js"></script>
    <script src="main.js" defer></script>
</head>
<body>
    {header(file)}
    <main id="main">
        {content}
    </main>
    {footer()}
</body>
</html>
"""
    (ROOT / file).write_text(html, encoding="utf-8")

render("index.html", "Pediatric Dentistry in Huntington Beach", f"""
    <section class="hero">
        <div class="hero-inner wrap">
            <div class="hero-copy">
                <span class="kicker">Pediatric dentistry in Huntington Beach</span>
                <h1>Little teeth.<br> <em>Big smiles.</em></h1>
                <p class="lead">From first teeth to teen smiles, we help kids feel at home at our two Huntington Beach offices.</p>
                <div class="buttons">
                    <a class="button primary" href="locations.html#schedule">Book a visit</a>
                    <a class="button outline" href="about.html">Meet our doctors</a>
                </div>
            </div>
            <div class="hero-photo">
                <img class="portrait" src="assets/clinic.webp" alt="Illustrative photograph of a smiling child and a dental professional" width="1536" height="1024" fetchpriority="high">
                <img class="mascot" src="assets/cartoon-tooth.png" width="150" height="135" alt="">
                <span class="sun-rays" aria-hidden="true"></span>
            </div>
        </div>
    </section>
    <div class="quick-links">
        <div class="quick-inner wrap">
            <a class="quick-link" href="first-visit.html"><span class="dot"></span> Your first visit</a>
            <a class="quick-link" href="services.html"><span class="dot"></span> Our services</a>
            <a class="quick-link" href="locations.html"><span class="dot"></span> Find an office</a>
        </div>
    </div>
    <section class="section">
        <div class="wrap">
            <div class="section-head">
                <div><span class="kicker">Care for every stage</span><h2>Every smile starts somewhere.</h2></div>
                <p>Get to know the different ways pediatric dental care can support your child as they grow.</p>
            </div>
            <div class="service-grid">
                <a class="service-card" href="services.html#preventive">
                    <span class="symbol" aria-hidden="true">✦</span>
                    <h3>Preventive care</h3><p>Regular checkups and cleanings to keep little smiles healthy.</p>
                    <span class="text-link">Learn more</span>
                </a>
                <a class="service-card" href="services.html#restorative">
                    <span class="symbol" aria-hidden="true">♡</span>
                    <h3>Restorative care</h3><p>Helping children feel comfortable while caring for their teeth.</p>
                    <span class="text-link">Learn more</span>
                </a>
                <a class="service-card" href="services.html#urgent">
                    <span class="symbol" aria-hidden="true">+</span>
                    <h3>Dental concerns</h3><p>Talk to our team when your child has a dental problem.</p>
                    <span class="text-link">Learn more</span>
                </a>
            </div>
        </div>
    </section>
    <section class="section soft">
        <div class="wrap split">
            <div class="picture"><img src="assets/family.webp" alt="Illustrative photograph of a parent helping a child brush his teeth" loading="lazy" width="1536" height="1024"></div>
            <div>
                <span class="kicker">Welcome to our practice</span>
                <h2>Your Aloha Visit</h2>
                <p class="lead">We call your child’s first appointment an Aloha Visit. It’s a chance to get to know each other, talk about brushing at home and plan the next steps together.</p>
                <ul class="check-list">
                    <li>What happens during a first appointment</li>
                    <li>What to bring with you</li>
                    <li>Questions to ask the dental team</li>
                </ul>
                <a href="first-visit.html" class="button primary" style="margin-top:28px">Plan your first visit</a>
            </div>
        </div>
    </section>
    <section class="section">
        <div class="wrap">
            <div class="section-head">
                <div><span class="kicker">Close to home</span><h2>Two locations, one dental home.</h2></div>
                <a href="locations.html" class="text-link">Explore our locations</a>
            </div>
            {location_cards()}
        </div>
    </section>""")

render("about.html", "About Us", f"""
    <section class="page-hero cream">
        <div class="wrap split interior-split">
            <div>
                <span class="kicker">About our practice</span>
                <h1>Small smiles.<br>Big hearts.</h1>
                <p class="lead">Getting to know the people caring for your child matters. Welcome to A Tooth Doctor for Kids.</p>
            </div>
            <img src="assets/bg2.jpg" alt="Ocean mural and seating at the dental office" width="1660" height="1000">
        </div>
    </section>
    <section class="section" id="doctors">
        <div class="wrap">
            <div class="section-head"><h2>Meet our doctors</h2></div>
            <div class="doctors">
                <article>
                    <img src="assets/chen.jpg" width="360" height="400" alt="Dr. Suelene Chen">
                    <h3>Dr. Suelene Chen</h3>
                    <p>A Huntington Beach native, Dr. Chen studied at Loma Linda University and completed her pediatric dental training in 2005. She has also coached local youth soccer.</p>
                </article>
                <article>
                    <img src="assets/arita.jpg" alt="Dr. Robin Arita">
                    <h3>Dr. Robin Arita</h3>
                    <p>Dr. Arita studied at UCLA and earned her dental degree at UC San Francisco. She worked with veterans in Palo Alto before specializing in pediatric dentistry.</p>
                </article>
                <article>
                    <img src="assets/do.jpg" alt="Dr. Susan Do">
                    <h3>Dr. Susan Do</h3>
                    <p>Dr. Do studied microbial biology at UC Berkeley and dentistry at the University of the Pacific. She served as chief resident during her pediatric training at Rutgers.</p>
                </article>
            </div>
        </div>
    </section>
    {cta()}""")

render("services.html", "Services", f"""
    <section class="page-hero">
        <div class="narrow">
            <span class="kicker">Pediatric dental care</span>
            <h1>Care for growing smiles.</h1>
            <p class="lead">Explore common reasons for a pediatric dental visit, from routine checkups to dental concerns.</p>
        </div>
    </section>
    <section class="section">
        <div class="wrap detail-grid">
            <nav class="side-nav" aria-label="Services on this page">
                <h3>Explore care</h3>
                <a href="#preventive">Preventive care</a>
                <a href="#restorative">Restorative care</a>
                <a href="#urgent">Dental concerns</a>
                <a href="#questions">Questions about treatment</a>
            </nav>
            <div>
                <article class="detail-item" id="preventive">
                    <span class="symbol" aria-hidden="true" style="background:var(--mint)">✦</span>
                    <h2>Preventive care</h2>
                    <p>Routine dental care helps monitor a child's oral health as their teeth develop. Talk with the dental team about checkups, cleaning, and habits at home.</p>
                    <a href="first-visit.html" class="text-link" style="justify-self:start">Prepare for a visit</a>
                </article>
                <article class="detail-item" id="restorative">
                    <span class="symbol" aria-hidden="true" style="background:var(--peach)">♡</span>
                    <h2>Restorative care</h2>
                    <p>If your child has a cavity or a damaged tooth, the dentist can assess their individual needs and discuss suitable options with you.</p>
                </article>
                <article class="detail-item" id="urgent">
                    <span class="symbol" aria-hidden="true" style="background:var(--sun)">+</span>
                    <h2>Dental concerns</h2>
                    <p>If your child has tooth pain, an injury, or another dental concern, contact the office to discuss the appropriate next step.</p>
                    <a href="locations.html" class="button outline" style="justify-self:start">Contact the office</a>
                </article>
                <article class="detail-item" id="questions">
                    <h2>Questions about treatment?</h2>
                    <p>Ask our team about available treatments, appointment options, and your child's individual needs.</p>
                    <a href="locations.html#schedule" class="button primary" style="justify-self:start">Talk to our team</a>
                </article>
            </div>
        </div>
    </section>
    {cta()}""")

render("first-visit.html", "Your First Visit", f"""
    <section class="page-hero peach">
        <div class="wrap split interior-split">
            <div>
                <span class="kicker">Your first visit</span>
                <h1>Say aloha!</h1>
                <p class="lead">At your child’s Aloha Visit, we’ll get to know your family, share tips for home care and make a plan together.</p>
                <a href="locations.html#schedule" class="button primary" style="margin-top:28px">Plan your visit</a>
            </div>
            <img src="assets/family.webp" alt="Illustrative photograph of a parent and smiling child with a toothbrush" width="1536" height="1024">
        </div>
    </section>
    <section class="section">
        <div class="wrap">
            <div class="section-head"><div><span class="kicker">What to expect</span><h2>From hello to goodbye.</h2></div><p>A simple outline of a typical first visit. Your child's appointment may vary according to their needs.</p></div>
            <div class="steps">
                <div class="step"><span class="symbol">♡</span><h3>Say hello</h3><p>Meet the team, share your child's health history and let us know about any worries.</p></div>
                <div class="step"><span class="symbol">✦</span><h3>Meet the dentist</h3><p>The dentist will learn about your child's oral health and discuss any necessary care.</p></div>
                <div class="step"><span class="symbol">✓</span><h3>Make a plan</h3><p>Ask questions and discuss what happens next, including any follow-up appointments.</p></div>
            </div>
        </div>
    </section>
    <section class="section soft">
        <div class="wrap split">
            <div><span class="kicker">Before you arrive</span><h2>What to bring.</h2><p class="lead">Contact the office for any required forms or specific preparation.</p></div>
            <ul class="check-list">
                <li>Parent or guardian identification</li>
                <li>Insurance information, if applicable</li>
                <li>A list of current medications and allergies</li>
                <li>Any questions or concerns for the dentist</li>
            </ul>
        </div>
    </section>
    <section class="section">
        <div class="narrow">
            <div class="center"><h2>Questions from parents</h2></div>
            <div class="faq">
                <details><summary>How should I prepare my child?</summary><p>Talk about the visit in a positive, reassuring way and let the dental team know if your child is nervous.</p></details>
                <details><summary>Can I stay with my child during the appointment?</summary><p>Ask the office about its policies and any accommodations for your child's needs when you schedule.</p></details>
                <details><summary>Do you accept my insurance?</summary><p>Contact the office with your specific insurance plan so the team can help you confirm your coverage and options.</p></details>
                <details><summary>How do I make an appointment?</summary><p>Choose one of our two locations and call the office to arrange your visit.</p></details>
            </div>
        </div>
    </section>
    {cta()}""")

render("locations.html", "Locations and Appointments", f"""
    <section class="page-hero">
        <div class="narrow">
            <span class="kicker">Find your dental home</span>
            <h1>Two offices.<br>One familiar smile.</h1>
            <p class="lead">Choose the Huntington Beach location that's most convenient for your family. We look forward to seeing you.</p>
        </div>
    </section>
    <section class="section" id="schedule" style="scroll-margin-top:135px">
        <div class="wrap">
            <div class="section-head"><div><span class="kicker">Visit us</span><h2>Choose your location.</h2></div><p>Call to schedule, ask about office hours, or get directions.</p></div>
            {location_cards()}
            
        </div>
    </section>
    <section class="section soft">
        <div class="narrow center">
            <span class="kicker">New to our practice?</span>
            <h2>Here's to a happy first visit.</h2>
            <p class="lead">Learn what to expect before your child's appointment.</p>
            <a class="button primary" href="first-visit.html" style="margin-top:30px">First visit guide</a>
        </div>
    </section>""")
