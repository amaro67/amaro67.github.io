import test from 'node:test';
import assert from 'node:assert/strict';
import { match } from '../site/match.js';
import { services, hiring, notFor } from '../site/content.mjs';

const cases = {
  agents: ['We write Instagram posts by hand every day', 'We copy orders from email into Excel every morning', 'Customer orders arrive by email and we type them into SAP', 'Kupci šalju narudžbe mejlom a mi ih unosimo u ERP', 'Wir übertragen Bestellungen aus PDF ins ERP', 'Prekucavamo narudžbenice u Pantheon', 'We retype supplier invoices by hand', 'Our sales reps send orders by WhatsApp and someone types them into Excel', 'Can AI answer our support emails?', 'Unsere Mitarbeiter tippen Rechnungen ab, jeden Tag', 'Želim automatizirati izvještaje', 'Three people spend their mornings entering delivery notes into our accounting software', 'Wir müssen alles manuell ins System eingeben', 'We don’t want to copy orders into SAP by hand anymore.', 'We do not want to retype invoices every day. It takes two hours.', 'We need someone to stop my team from re-keying orders from the customer portal', 'Build an MCP server for our product'],
  stores: ['Želim web shop za tri tržišta', 'Wir brauchen einen Onlineshop', 'Our Shopify store is slow in Germany', 'We need a new CMS for our marketing team', 'Treba nam online prodavnica', 'Our Next.js storefront is slow'],
  customers: ['We have customer data in five tools', 'Our newsletter goes to the wrong people', 'We need a CRM with GDPR consent', 'Podaci o kupcima su nam svuda', 'Kundendaten liegen in drei Systemen', 'What type of CRM would you recommend?', 'Imamo kupce u tri Excel tabele i niko ne zna koja je tačna', 'Salesforce and HubSpot show different contacts'],
  bookings: ['Trebam stranicu za rezervacije apartmana', 'I need a website for my restaurant', 'Guests cannot see free appointments', 'Ich brauche eine Webseite für meine Ferienwohnung'],
  apps: ['We need a mobile app for our drivers', 'Build an API between our warehouse and accounting', 'Treba nam aplikacija za skladište', 'We need a job scheduler for our warehouse', 'We do not need a website but an app', 'Sync Salesforce with HubSpot', 'Vorremmo collegare il magazzino con il programma di contabilità', 'Treba nam da se magacin i knjigovodstvo povežu', 'Integrate Salesforce with our ERP', 'Need a SaaS MVP built with React and Node', 'Contractor to extend our Angular and .NET platform', 'We need a freelance React developer for 3 months', 'Il nostro gestionale non comunica con il sito di e-commerce', 'Želimo da se naš web shop i skladište automatski usklađuju'],
  hiring: ['We want to hire a React developer', 'Looking for a full-time software engineer for our product team', 'We do not need a website, we need a .NET developer', 'Tražimo programera za stalni posao'],
  none: ['fix my roof', 'Penetration test', 'hello'],
};
for (const [id, needs] of Object.entries(cases)) for (const need of needs) {
  test(`${id}: ${need}`, () => assert.equal(match(need, [...services, hiring]).service?.id ?? 'none', id));
}

test('asks instead of guessing when two services are close', () => {
  assert.equal(match('An app and a website', [...services, hiring]).sure, false);
});

test('a German practice website is a website', () => {
  assert.equal(match('Wir brauchen eine neue Internetseite für unsere Zahnarztpraxis', [...services, hiring]).service.id, 'bookings');
});

test('says when Amar is not the right person', () => {
  for (const need of ['24/7 support for our online store', 'Support around the clock', 'Someone full-time, starting immediately']) assert.ok(match(need, [...services, hiring]).limit, need);
  for (const need of ['Our whole team retypes orders', 'Looking for a full-time software engineer for our product team', 'Two people in our team type invoices']) assert.equal(match(need, [...services, hiring]).limit, null, need);
});
test('the limits are the ones on the page', () => {
  for (const [need, i] of [['24/7', 0], ['full-time tomorrow', 1]]) assert.equal(match(need, services).limit, notFor[i]);
});

test('a request for several people goes to a person', () => {
  for (const need of ['We need a whole team of ten developers', 'We need 5 developers']) {
    const { service, sure, limit } = match(need, [...services, hiring]);
    assert.deepEqual([service, sure, limit], [null, false, null], need);
  }
});
