import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { Stage1Flow } from '../src/components/Stage1Flow';
import { Stage2Flow } from '../src/components/Stage2Flow';
import { Stage3Flow } from '../src/components/Stage3Flow';
import { Stage4Flow } from '../src/components/Stage4Flow';
import { generateAlexStage4Payload } from '../src/fixtures/alexRiveraScenario';

describe('UI Craftsmanship & Motion Polish Engine Validation (Rule #5 & Kowalski Standards)', () => {
  it('1. renders Stage1Flow with native disclosure-details accordions', () => {
    const html = renderToString(
      React.createElement(Stage1Flow, {
        scenarioId: 'alex',
        onRestartDemo: vi.fn(),
        onExitDemo: vi.fn(),
        onSwitchToByok: vi.fn(),
      })
    );
    expect(html).toContain('disclosure-details');
    expect(html).toContain('Why this matters');
  });

  it('2. renders Stage2Flow with native disclosure-details accordions', () => {
    const html = renderToString(
      React.createElement(Stage2Flow, {
        scenarioId: 'alex',
        selectedArchetypeId: 'arch-a',
        clarificationAnswerId: 'opt-confirmed',
        onBackToStage1: vi.fn(),
        onRestartDemo: vi.fn(),
        onExitDemo: vi.fn(),
      })
    );
    expect(html).toContain('disclosure-details');
    expect(html).toContain('How these choices follow your target jobs');
  });

  it('3. renders Stage3Flow with native disclosure-details accordions', () => {
    const html = renderToString(
      React.createElement(Stage3Flow, {
        scenarioId: 'alex',
        anchorTitle: 'Solutions Architect',
        keywordItems: [],
        pinnedSkills: [],
        isBlueprintApproved: true,
        onBackToBlueprint: vi.fn(),
        onRestartDemo: vi.fn(),
        onExitDemo: vi.fn(),
      })
    );
    expect(html).toContain('disclosure-details');
    expect(html).toContain('View drafting details');
  });

  it('4. renders Stage4Flow with manual entry notice disclosure-details accordion', () => {
    const payload = generateAlexStage4Payload();
    const html = renderToString(
      React.createElement(Stage4Flow, {
        payload,
        onBackToStage3: vi.fn(),
        onBackToBlueprint: vi.fn(),
        onRestartDemo: vi.fn(),
        onExitDemo: vi.fn(),
      })
    );
    expect(html).toContain('disclosure-details');
    expect(html).toContain('Manual entry &amp; volatile session notice');
  });
});
