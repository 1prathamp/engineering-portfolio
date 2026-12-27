// Dropdown behaviour shared by every page.
//
// 1. Dropdowns with the same name, such as <details name="job">, open one at a time.
// 2. On a phone, the sections of a project page (class "split") fold up under
//    their headings, also one at a time. On a wide screen they are always open.

function keepInView(element) {
  // Closing something above can push the tapped heading off the top of the screen.
  const bar = document.querySelector('.bar');
  if (element.getBoundingClientRect().top < (bar ? bar.offsetHeight : 0)) element.scrollIntoView();
}

const dropdowns = [...document.querySelectorAll('details[name]')];
for (const details of dropdowns) {
  details.addEventListener('toggle', () => {
    if (!details.open) return;
    for (const other of dropdowns) {
      if (other !== details && other.getAttribute('name') === details.getAttribute('name')) other.open = false;
    }
    keepInView(details);
  });
}

const sections = [...document.querySelectorAll('.split')];
const phone = matchMedia('(max-width: 820px)');

function openSection(chosen) {
  for (const section of sections) {
    const open = section === chosen;
    section.classList.toggle('closed', !open);
    section.querySelector('h2 button').setAttribute('aria-expanded', open);
  }
}

function layOut() {
  for (const section of sections) {
    const heading = section.querySelector('h2');
    const button = heading.querySelector('button');
    if (phone.matches && !button) {
      const added = document.createElement('button');
      added.type = 'button';
      added.append(...heading.childNodes);
      added.addEventListener('click', () => {
        openSection(section.classList.contains('closed') ? section : null);
        keepInView(section);
      });
      heading.append(added);
    } else if (!phone.matches && button) {
      heading.replaceChildren(...button.childNodes);
      section.classList.remove('closed');
    }
  }
  if (phone.matches && sections.length) openSection(linked() || sections[0]);
}

function linked() {
  return sections.find((section) => section.id && `#${section.id}` === location.hash);
}

// A link such as #files opens that section before going to it.
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  const section = link && sections.find((s) => s.id && `#${s.id}` === link.getAttribute('href'));
  if (section && phone.matches) openSection(section);
});

phone.addEventListener('change', layOut);
layOut();
if (linked()) linked().scrollIntoView();
