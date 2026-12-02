import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loadEmailConfig } from './emailConfig';
import { createMemoryEmailSender } from './emailSender';
import { renderActionEmail } from './templates';

describe('renderActionEmail', () => {
  it('renders matching HTML and plain-text versions with the action link', () => {
    const email = renderActionEmail({
      to: 'owner@shop.test',
      subject: 'Verify your email',
      greetingName: 'Sam',
      intro: 'Confirm your email to finish setting up TillTally.',
      actionLabel: 'Verify email',
      actionUrl: 'https://app.tilltally.example/verify-email?token=abc',
      footnote: 'This link expires in 24 hours.',
    });

    assert.equal(email.subject, 'Verify your email');
    assert.match(email.text, /Hi Sam,/);
    assert.match(email.text, /https:\/\/app\.tilltally\.example\/verify-email\?token=abc/);
    assert.match(email.html, /href="https:\/\/app\.tilltally\.example\/verify-email\?token=abc"/);
    assert.match(email.html, /This link expires in 24 hours\./);
  });

  it('escapes user-controlled values in HTML', () => {
    const email = renderActionEmail({
      to: 'x@shop.test',
      subject: 'Invite',
      greetingName: '<img src=x onerror=alert(1)>',
      intro: 'Join "Kiwi & Co" <b>now</b>',
      actionLabel: 'Accept',
      actionUrl: 'https://app.example/invite?token=1&x="y"',
    });

    assert.equal(email.html.includes('<img src=x'), false);
    assert.match(email.html, /&lt;img src=x onerror=alert\(1\)&gt;/);
    assert.match(email.html, /Kiwi &amp; Co/);
    assert.match(email.html, /href="https:\/\/app\.example\/invite\?token=1&amp;x=&quot;y&quot;"/);
  });

  it('refuses non-https links outside local development', () => {
    assert.throws(
      () =>
        renderActionEmail({
          to: 'x@shop.test',
          subject: 's',
          greetingName: 'a',
          intro: 'b',
          actionLabel: 'c',
          actionUrl: 'javascript:alert(1)',
        }),
      /action URL/,
    );
  });
});

describe('createMemoryEmailSender', () => {
  it('records sent messages for tests', async () => {
    const sender = createMemoryEmailSender();
    await sender.send({ to: 'a@b.test', subject: 'Hi', text: 't', html: '<p>t</p>' });

    assert.deepEqual(
      sender.sent.map((message) => message.to),
      ['a@b.test'],
    );
  });
});

describe('loadEmailConfig', () => {
  it('defaults to the local Mailpit server in development', () => {
    const config = loadEmailConfig({ NODE_ENV: 'development' });

    assert.equal(config.transport, 'smtp');
    assert.equal(config.smtp?.host, 'localhost');
    assert.equal(config.smtp?.port, 1025);
    assert.equal(config.publicAppUrl, 'http://localhost:5173');
  });

  it('requires SMTP settings, sender and public URL in production', () => {
    assert.throws(() => loadEmailConfig({ NODE_ENV: 'production' }), /SMTP_HOST/);
    assert.throws(
      () =>
        loadEmailConfig({
          NODE_ENV: 'production',
          SMTP_HOST: 'smtp.example',
          EMAIL_FROM: 'TillTally <no-reply@example.com>',
          PUBLIC_APP_URL: 'http://insecure.example',
        }),
      /PUBLIC_APP_URL must use https/,
    );
  });

  it('allows http only for a local production-mode stack', () => {
    const config = loadEmailConfig({
      NODE_ENV: 'production',
      SMTP_HOST: 'mail',
      EMAIL_FROM: 'TillTally <no-reply@tilltally.local>',
      PUBLIC_APP_URL: 'http://localhost:8080',
    });

    assert.equal(config.publicAppUrl, 'http://localhost:8080');
  });

  it('accepts a complete production configuration', () => {
    const config = loadEmailConfig({
      NODE_ENV: 'production',
      SMTP_HOST: 'smtp.example',
      SMTP_PORT: '587',
      SMTP_USER: 'apikey',
      SMTP_PASS: 'secret-value',
      EMAIL_FROM: 'TillTally <no-reply@example.com>',
      PUBLIC_APP_URL: 'https://app.example.com/',
    });

    assert.equal(config.smtp?.port, 587);
    assert.equal(config.smtp?.secure, false);
    assert.equal(config.publicAppUrl, 'https://app.example.com');
  });

  it('only allows the in-memory transport in tests', () => {
    assert.equal(
      loadEmailConfig({ NODE_ENV: 'test', EMAIL_TRANSPORT: 'memory' }).transport,
      'memory',
    );
    assert.throws(
      () => loadEmailConfig({ NODE_ENV: 'production', EMAIL_TRANSPORT: 'memory' }),
      /memory/,
    );
  });
});
