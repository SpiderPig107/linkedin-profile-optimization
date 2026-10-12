import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { SecurityPrivacyPage } from '../src/components/SecurityPrivacyPage';

describe('Security & Privacy Nontechnical Page Audit', () => {
  const renderedHtml = renderToString(
    React.createElement(SecurityPrivacyPage, {
      onBack: () => {},
      onClearSession: () => {},
    })
  );

  // Separate main visible content from collapsed <details> content
  const detailsMatch = renderedHtml.match(/<details[\s\S]*?<\/details>/);
  const detailsContent = detailsMatch ? detailsMatch[0] : '';
  const visibleContent = renderedHtml.replace(/<details[\s\S]*?<\/details>/, '');

  describe('1. Title & Compact Preview Notice', () => {
    it('renders exact approved page title', () => {
      expect(renderedHtml).toContain('Your information and privacy');
    });

    it('renders exact compact preview notice', () => {
      expect(renderedHtml).toContain('You’re using a preview.');
      expect(renderedHtml).toContain('The sample demo and document preview do not use live AI.');
      expect(renderedHtml).toContain('Personal profile optimization with Google Gemini is not available yet.');
    });
  });

  describe('2. Four Bounded Question & Answer Sections', () => {
    it('Question 1: Are my documents sent anywhere?', () => {
      expect(renderedHtml).toContain('Are my documents sent anywhere?');
      expect(renderedHtml).toContain(
        'During this preview, your imported CV and LinkedIn information are processed in your browser. They are not sent to Google or our servers for analysis.'
      );
      expect(renderedHtml).toContain(
        'When live AI becomes available, the information needed to optimize your profile will be sent directly to Google.'
      );
    });

    it('Question 2: Do you keep my information?', () => {
      expect(renderedHtml).toContain('Do you keep my information?');
      expect(renderedHtml).toContain(
        'The app does not save your imported documents or working profile for a future visit.'
      );
      expect(renderedHtml).toContain(
        'Refreshing or closing the page resets your progress. It does not delete the original documents on your computer or text you have already copied.'
      );
    });

    it('Question 3: How will my API key be used?', () => {
      expect(renderedHtml).toContain('How will my API key be used?');
      expect(renderedHtml).toContain(
        'An API key lets the app use Google Gemini through your Google account.'
      );
      expect(renderedHtml).toContain(
        'The planned setup keeps your key only during your current visit and does not send it to our servers. This will be checked before live AI is enabled.'
      );
    });

    it('Question 4: Could I be charged?', () => {
      expect(renderedHtml).toContain('Could I be charged?');
      expect(renderedHtml).toContain('The preview does not make AI requests.');
      expect(renderedHtml).toContain(
        'When you use live AI, Google’s usage limits and charges may apply to your account. You can manage your key and usage in Google AI Studio.'
      );
      expect(renderedHtml).toContain('https://ai.google.dev/gemini-api/terms');
      expect(renderedHtml).toContain('https://aistudio.google.com/apikey');
    });
  });

  describe('3. Collapsed Secondary Details Section', () => {
    it('has <details> labeled More details', () => {
      expect(detailsContent).toBeTruthy();
      expect(detailsContent).toContain('More details');
    });

    it('describes future API-key handling as planned and awaiting testing (not verified)', () => {
      expect(detailsContent).toContain(
        'Future API-key handling is planned and awaiting implementation and independent security testing—it is not yet active or verified in this preview.'
      );
    });

    it('discloses Google terms, prior request persistence, and device hygiene', () => {
      expect(detailsContent).toContain(
        'Google handles information sent for analysis under its own terms.'
      );
      expect(detailsContent).toContain(
        'Closing the app resets current progress, but does not delete information that was already sent to Google during a previous live request.'
      );
      expect(detailsContent).toContain(
        'Use a trusted browser profile and device free from malicious software or unauthorized extensions.'
      );
    });
  });

  describe('4. Jargon & Absolute Claims Audit on Visible Main Content', () => {
    const forbiddenMainTerms = [
      'persistent database',
      'backend',
      'proxy',
      'RAM',
      'session memory',
      'payload',
      'inference',
      'Planned Protections',
      'No data leaves your machine',
      'saves nothing',
      'token charges',
      'budget cap',
    ];

    forbiddenMainTerms.forEach((term) => {
      it(`does not contain forbidden term "${term}" in visible main content`, () => {
        expect(visibleContent.toLowerCase()).not.toContain(term.toLowerCase());
      });
    });
  });

  describe('5. Primary & Secondary Actions Audit', () => {
    it('provides clear primary Back action', () => {
      expect(renderedHtml).toContain('◀ Back to welcome');
    });

    it('labels secondary clearing action as "Clear session", not "Disconnect"', () => {
      expect(renderedHtml).toContain('Clear session');
      expect(renderedHtml).not.toContain('Disconnect &amp; clear session');
      expect(renderedHtml).not.toContain('Confirm Disconnect');
    });
  });
});
