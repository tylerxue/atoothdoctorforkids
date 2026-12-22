# A Tooth Doctor for Kids — Version A — Original

A static, responsive website design using plain, readable HTML, CSS and JavaScript.
No build dependencies, external font requests, tracking, database, or patient-data collection.

## Preview or deploy

Open `dist/index.html` in a browser, or serve the contents of `dist/` on a static web server.
Every page uses relative links.

The optional Python generator overwrites the five HTML pages. Edit the template if you plan to regenerate them.

## Files
- `dist/index.html`: home
- `dist/about.html`: about and doctor section
- `dist/services.html`: service overview
- `dist/first-visit.html`: first visit and expandable FAQs
- `dist/locations.html`: two locations and appointment entry
- `dist/styles.css`: shared design tokens, layout, responsive breakpoints
- `dist/main.js`: small responsive navigation script
- `dist/assets/`: original practice assets, licensed Nunito typeface and two AI-generated photos
- `build_pages.py`: optional template generator to update all pages together; run `python build_pages.py` after editing it. No runtime dependency on Python.

## Themes and sources
The default uses the practice colors. Add ?theme=coastal to any page to preview the alternate palette. The script in dist/palette.js carries the color choice through navigation.
Logo, tooth mascot, office mural, dentist portraits, first visit name, office contact details and profile information come from http://atoothdoctorforkids.com/ and its AlohaVisit.aspx, MeetTheDoctors.aspx and Contacts.aspx pages. Nunito is provided locally under the SIL Open Font License in dist/assets/OFL.txt.
The two images clinic.webp and family.webp are AI-generated illustrations. Replace them with approved photos as needed. Confirm the current doctor roster, office details and copy before public launch. The website uses telephone scheduling. Review noindex before public launch.
# atoothdoctorforkids
