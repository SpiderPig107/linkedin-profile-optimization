import React, { useState, useEffect } from 'react';
import type { KeywordFitItem } from '../types/seoBlueprint';
import type {
  Stage3StepKey,
  AboutAngleKey,
  AboutLengthKey,
  SkillCategoryGroup,
  RoleExperienceDraft,
  CredentialEntryDraft,
  ProjectEntryDraft,
  SampleScenarioId,
  Stage4Payload,
} from '../types/profileProduction';
import {
  generateStage3Experience,
  generateStage3SkillsBank,
  generateStage3AboutDraft,
  generateStage3Headlines,
  stage3StaticMeta,
} from '../fixtures/mayaChenScenario';
import {
  alexScenarioStaticMeta,
  generateAlexExperience,
  generateAlexCredentials,
  generateAlexProjects,
  generateAlexSkillsBank,
  generateAlexAboutDraft,
  generateAlexHeadlines,
} from '../fixtures/alexRiveraScenario';

export interface Stage3FlowProps {
  scenarioId?: SampleScenarioId;
  anchorTitle: string;
  keywordItems: KeywordFitItem[];
  pinnedSkills: KeywordFitItem[];
  isBlueprintApproved: boolean;
  clarificationAnswerId?: string;
  clarificationUserAnswer?: string;
  isPersonalMode?: boolean;
  initialStep?: Stage3StepKey;
  onBackToBlueprint: () => void;
  onRestartDemo: () => void;
  onExitDemo: () => void;
  onProceedToStage4?: (payload: Stage4Payload) => void;
}

export const Stage3Flow: React.FC<Stage3FlowProps> = ({
  scenarioId = 'alex',
  anchorTitle,
  keywordItems,
  pinnedSkills,
  isBlueprintApproved,
  clarificationAnswerId = 'opt-confirmed',
  clarificationUserAnswer,
  isPersonalMode = false,
  initialStep,
  onBackToBlueprint,
  onRestartDemo,
  onExitDemo,
  onProceedToStage4,
}) => {
  // Current Sub-step across 8-step sequence:
  // 3.1 Experience -> 3.2 Education -> 3.3 Certifications & Licenses -> 3.4 Projects -> 3.5 Skills -> 3.6.1 About Style -> 3.6.2 About Review -> 3.7 Headline Selection
  const [currentStep, setCurrentStep] = useState<Stage3StepKey>(initialStep || 'step3_experience');

  useEffect(() => {
    if (initialStep) {
      setCurrentStep(initialStep);
    }
  }, [initialStep]);

  // Step 3.1: Experience Review State (Multi-Role Accordion)
  const [experienceRoles, setExperienceRoles] = useState<RoleExperienceDraft[]>(() =>
    scenarioId === 'alex'
      ? generateAlexExperience()
      : [
          generateStage3Experience({
            clarificationAnswerId,
            clarificationUserAnswer,
            keywordItems,
          }),
        ]
  );
  const [expandedRoleId, setExpandedRoleId] = useState<string>(() => experienceRoles[0]?.roleId || '');
  const [editingBulletId, setEditingBulletId] = useState<string | null>(null);
  const [bulletEditText, setBulletEditText] = useState<string>('');
  const [experienceApproved, setExperienceApproved] = useState<boolean>(false);

  // Step 3.2: Education State (Universal Accordion - Degrees)
  const [educationEntries, setEducationEntries] = useState<CredentialEntryDraft[]>(() =>
    scenarioId === 'alex'
      ? generateAlexCredentials().filter((c) => c.classification === 'degree')
      : []
  );
  const [expandedEducationId, setExpandedEducationId] = useState<string>(() => educationEntries[0]?.id || '');
  const [editingEducationId, setEditingEducationId] = useState<string | null>(null);
  const [educationEditText, setEducationEditText] = useState<string>('');
  const [educationApproved, setEducationApproved] = useState<boolean>(scenarioId === 'maya');

  // Step 3.3: Certifications & Licenses State (Universal Accordion - Professional Certifications & Continuing Ed)
  const [certificationEntries, setCertificationEntries] = useState<CredentialEntryDraft[]>(() =>
    scenarioId === 'alex'
      ? generateAlexCredentials().filter((c) => c.classification !== 'degree')
      : []
  );
  const [expandedCertId, setExpandedCertId] = useState<string>(() => certificationEntries[0]?.id || '');
  const [certificationsApproved, setCertificationsApproved] = useState<boolean>(scenarioId === 'maya');


  // Step 3.4: Standalone Projects State (Universal Accordion)
  const [projects, setProjects] = useState<ProjectEntryDraft[]>(() =>
    scenarioId === 'alex' ? generateAlexProjects() : []
  );
  const [expandedProjectId, setExpandedProjectId] = useState<string>(() => projects[0]?.id || '');
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectEditText, setProjectEditText] = useState<string>('');
  const [projectsApproved, setProjectsApproved] = useState<boolean>(scenarioId === 'maya');

  // Step 3.5: Skills Bank State
  const [skillCategories, setSkillCategories] = useState<SkillCategoryGroup[]>(() =>
    scenarioId === 'alex'
      ? generateAlexSkillsBank(pinnedSkills.map((k) => k.keyword), keywordItems)
      : generateStage3SkillsBank(pinnedSkills, keywordItems)
  );
  const [skillsApproved, setSkillsApproved] = useState<boolean>(false);

  // Step 3.6.1: About Style Preferences
  const [aboutAngle, setAboutAngle] = useState<AboutAngleKey>('operational_depth');
  const [customThesis, setCustomThesis] = useState<string>('');
  const [aboutLength, setAboutLength] = useState<AboutLengthKey>('balanced');

  // Step 3.6.2: About Draft & Review State
  const [aboutDraft, setAboutDraft] = useState(() =>
    scenarioId === 'alex'
      ? generateAlexAboutDraft({
          angle: 'operational_depth',
          customThesis: '',
          lengthBracket: 'balanced',
          anchorTitle,
        })
      : generateStage3AboutDraft({
          angle: 'operational_depth',
          customThesis: '',
          lengthBracket: 'balanced',
          anchorTitle,
          clarificationAnswerId,
        })
  );
  const [isEditingAbout, setIsEditingAbout] = useState<boolean>(false);
  const [aboutEditText, setAboutEditText] = useState<string>(aboutDraft.draftText);
  const [aboutApproved, setAboutApproved] = useState<boolean>(false);

  // Step 3.7: Headline State (Old Featured step remains excluded)
  const [headlineOptions, setHeadlineOptions] = useState(() =>
    scenarioId === 'alex' ? generateAlexHeadlines(anchorTitle) : generateStage3Headlines(anchorTitle)
  );
  const [selectedHeadlineId, setSelectedHeadlineId] = useState<string>('hl-1');
  const [customHeadlineText, setCustomHeadlineText] = useState<string>(
    headlineOptions[0]?.headlineText || ''
  );
  const [headlineApproved, setHeadlineApproved] = useState<boolean>(false);

  // Stage 4 Handoff Completion State
  const [showCompletionModal, setShowCompletionModal] = useState<boolean>(false);

  // Blueprint synchronization fingerprint
  const currentBlueprintFingerprint = JSON.stringify({
    scenarioId,
    anchorTitle,
    clarificationAnswerId,
    keywordIds: keywordItems.map((k) => `${k.id}:${k.isIncluded}:${k.employerAssociation || ''}:${k.isPinned}`),
    pinnedSkills,
  });

  const [syncedFingerprint, setSyncedFingerprint] = useState<string>(currentBlueprintFingerprint);

  // Outdated / Blueprint drift condition
  const isBlueprintOutdated = !isBlueprintApproved || currentBlueprintFingerprint !== syncedFingerprint;

  // Invalidate section approvals when blueprint drifts or is unapproved
  // Outdated drafts cannot retain current approval merely because they remain visible
  useEffect(() => {
    if (isBlueprintOutdated) {
      setExperienceApproved(false);
      setSkillsApproved(false);
      setAboutApproved(false);
      setHeadlineApproved(false);
      if (scenarioId === 'alex') {
        setEducationApproved(false);
        setCertificationsApproved(false);
        setProjectsApproved(false);
      }
      setExperienceRoles((prev) => prev.map((r) => ({ ...r, isApproved: false })));
      setEducationEntries((prev) => prev.map((c) => ({ ...c, isApproved: false })));
      setCertificationEntries((prev) => prev.map((c) => ({ ...c, isApproved: false })));
      setProjects((prev) => prev.map((p) => ({ ...p, isApproved: false })));
      setAboutDraft((prev) => ({ ...prev, isApproved: false }));
    }
  }, [isBlueprintOutdated, scenarioId]);

  // Handler: Regenerate Stage 3 drafts from updated blueprint
  const handleRegenerateFromBlueprint = () => {
    const hasEdits =
      experienceRoles.some((r) => r.bullets.some((b) => b.isEdited)) ||
      educationEntries.some((c) => c.isEdited) ||
      projects.some((p) => p.isEdited) ||
      aboutDraft.isEdited ||
      headlineOptions.some((h) => h.isCustomEdited);


    if (hasEdits) {
      const proceed = window.confirm(
        'Regenerating will replace your custom edits with fresh drafts based on the updated blueprint. Do you wish to proceed?'
      );
      if (!proceed) return;
    }

    if (scenarioId === 'alex') {
      setExperienceRoles(generateAlexExperience());
      const allCreds = generateAlexCredentials();
      setEducationEntries(allCreds.filter((c) => c.classification === 'degree'));
      setCertificationEntries(allCreds.filter((c) => c.classification !== 'degree'));
      setProjects(generateAlexProjects());
      setSkillCategories(generateAlexSkillsBank(pinnedSkills.map((k) => k.keyword), keywordItems));
      const newAbout = generateAlexAboutDraft({
        angle: aboutAngle,
        customThesis,
        lengthBracket: aboutLength,
        anchorTitle,
      });
      setAboutDraft(newAbout);
      setAboutEditText(newAbout.draftText);
      const newHeadlines = generateAlexHeadlines(anchorTitle);
      setHeadlineOptions(newHeadlines);
      setCustomHeadlineText(newHeadlines[0]?.headlineText || '');
    } else {
      setExperienceRoles([
        generateStage3Experience({
          clarificationAnswerId,
          clarificationUserAnswer,
          keywordItems,
        }),
      ]);
      setEducationEntries([]);
      setCertificationEntries([]);
      setProjects([]);
      setSkillCategories(generateStage3SkillsBank(pinnedSkills, keywordItems));
      const newAbout = generateStage3AboutDraft({
        angle: aboutAngle,
        customThesis,
        lengthBracket: aboutLength,
        anchorTitle,
        clarificationAnswerId,
      });
      setAboutDraft(newAbout);
      setAboutEditText(newAbout.draftText);
      const newHeadlines = generateStage3Headlines(anchorTitle);
      setHeadlineOptions(newHeadlines);
      setCustomHeadlineText(newHeadlines[0]?.headlineText || '');
    }

    setSyncedFingerprint(currentBlueprintFingerprint);
  };

  // Handler: Keep custom edits and resolve against updated blueprint for renewed review
  const handleKeepEditsAndResolve = () => {
    setSyncedFingerprint(currentBlueprintFingerprint);
  };

  // ---------------------------------------------------------------------------
  // Step 3.1 Experience Handlers (Universal Accordion)
  // ---------------------------------------------------------------------------
  const handleToggleRole = (roleId: string) => {
    // Single-expanded accordion invariant (Rule #5 & ADR-16)
    setExpandedRoleId((prev) => (prev === roleId ? '' : roleId));
  };

  const handleStartEditBullet = (bulletId: string, currentText: string) => {
    setEditingBulletId(bulletId);
    setBulletEditText(currentText);
  };

  const handleSaveBullet = (roleId: string, bulletId: string) => {
    setExperienceRoles((prev) =>
      prev.map((role) =>
        role.roleId === roleId
          ? {
              ...role,
              isApproved: false,
              bullets: role.bullets.map((b) =>
                b.id === bulletId
                  ? {
                      ...b,
                      draftText: bulletEditText.trim(),
                      userEditedText: bulletEditText.trim(),
                      isEdited: true,
                    }
                  : b
              ),
            }
          : role
      )
    );
    setEditingBulletId(null);
    setExperienceApproved(false);
    // Dependency-aware invalidation (Amendment 5): evidence edit invalidates Skills Bank and About approvals
    setSkillsApproved(false);
    setAboutApproved(false);
  };

  const handleApproveRole = (roleId: string) => {
    if (isBlueprintOutdated) {
      alert('The Stage 2 blueprint is unapproved or has changed. Please resolve blueprint updates and renew approval.');
      return;
    }

    setExperienceRoles((prev) => {
      const updated = prev.map((r) => (r.roleId === roleId ? { ...r, isApproved: true } : r));
      const allApproved = updated.every((r) => r.isApproved);
      if (allApproved) {
        setExperienceApproved(true);
      }
      return updated;
    });

    // Auto-advance to next unapproved role
    const remainingUnapproved = experienceRoles.find((r) => r.roleId !== roleId && !r.isApproved);
    if (remainingUnapproved) {
      setExpandedRoleId(remainingUnapproved.roleId);
    }
  };

  const handleContinueFromExperience = () => {
    if (isBlueprintOutdated) {
      alert('The Stage 2 blueprint is unapproved or has changed. Please resolve blueprint updates and renew approval.');
      return;
    }
    const allRolesApproved = experienceRoles.every((r) => r.isApproved);
    if (!allRolesApproved) {
      alert('Please review and approve each role in your career history before continuing.');
      return;
    }
    setExperienceApproved(true);
    setCurrentStep('step3_education');
  };

  // ---------------------------------------------------------------------------
  // Step 3.2 Education Handlers (Universal Accordion - Degrees)
  // ---------------------------------------------------------------------------
  const handleToggleEducation = (credId: string) => {
    setExpandedEducationId((prev) => (prev === credId ? '' : credId));
  };

  const handleStartEditEducation = (credId: string, currentDesc: string) => {
    setEditingEducationId(credId);
    setEducationEditText(currentDesc);
  };

  const handleSaveEducation = (credId: string) => {
    setEducationEntries((prev) =>
      prev.map((c) =>
        c.id === credId
          ? {
              ...c,
              description: educationEditText.trim(),
              isEdited: true,
              isApproved: false,
            }
          : c
      )
    );
    setEditingEducationId(null);
    setEducationApproved(false);
    // Dependency-aware invalidation (Amendment 5): evidence edit invalidates Skills Bank and About approvals
    setSkillsApproved(false);
    setAboutApproved(false);
  };

  const handleApproveEducation = (credId: string) => {
    if (isBlueprintOutdated) {
      alert('The Stage 2 blueprint is unapproved or has changed. Please resolve blueprint updates and renew approval.');
      return;
    }

    setEducationEntries((prev) => {
      const updated = prev.map((c) => (c.id === credId ? { ...c, isApproved: true } : c));
      const allApproved = updated.every((c) => c.isApproved);
      if (allApproved) {
        setEducationApproved(true);
      }
      return updated;
    });

    const remainingUnapproved = educationEntries.find((c) => c.id !== credId && !c.isApproved);
    if (remainingUnapproved) {
      setExpandedEducationId(remainingUnapproved.id);
    }
  };

  const handleContinueFromEducation = () => {
    if (isBlueprintOutdated) {
      alert('The Stage 2 blueprint is unapproved or has changed. Please resolve blueprint updates and renew approval.');
      return;
    }
    if (educationEntries.length > 0) {
      const allApproved = educationEntries.every((c) => c.isApproved);
      if (!allApproved) {
        alert('Please review and approve each education record before continuing.');
        return;
      }
    }
    setEducationApproved(true);
    setCurrentStep('step3_certifications');
  };

  // ---------------------------------------------------------------------------
  // Step 3.3 Certifications & Licenses Handlers (Universal Accordion)
  // ---------------------------------------------------------------------------
  const handleToggleCert = (credId: string) => {
    setExpandedCertId((prev) => (prev === credId ? '' : credId));
  };

  const handleApproveCert = (credId: string) => {

    if (isBlueprintOutdated) {
      alert('The Stage 2 blueprint is unapproved or has changed. Please resolve blueprint updates and renew approval.');
      return;
    }

    setCertificationEntries((prev) => {
      const updated = prev.map((c) => (c.id === credId ? { ...c, isApproved: true } : c));
      const allApproved = updated.every((c) => c.isApproved);
      if (allApproved) {
        setCertificationsApproved(true);
      }
      return updated;
    });

    const remainingUnapproved = certificationEntries.find((c) => c.id !== credId && !c.isApproved);
    if (remainingUnapproved) {
      setExpandedCertId(remainingUnapproved.id);
    }
  };

  const handleContinueFromCertifications = () => {
    if (isBlueprintOutdated) {
      alert('The Stage 2 blueprint is unapproved or has changed. Please resolve blueprint updates and renew approval.');
      return;
    }
    if (certificationEntries.length > 0) {
      const allApproved = certificationEntries.every((c) => c.isApproved);
      if (!allApproved) {
        alert('Please review and approve each certification before continuing.');
        return;
      }
    }
    setCertificationsApproved(true);
    setCurrentStep('step3_projects');
  };

  // ---------------------------------------------------------------------------
  // Step 3.4 Standalone Projects Handlers (Universal Accordion)
  // ---------------------------------------------------------------------------
  const handleToggleProject = (projId: string) => {
    setExpandedProjectId((prev) => (prev === projId ? '' : projId));
  };

  const handleStartEditProject = (projId: string, currentDesc: string) => {
    setEditingProjectId(projId);
    setProjectEditText(currentDesc);
  };

  const handleSaveProject = (projId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projId
          ? {
              ...p,
              description: projectEditText.trim(),
              isEdited: true,
              isApproved: false,
            }
          : p
      )
    );
    setEditingProjectId(null);
    setProjectsApproved(false);
    // Dependency-aware invalidation (Amendment 5): evidence edit invalidates Skills Bank and About approvals
    setSkillsApproved(false);
    setAboutApproved(false);
  };

  const handleApproveProject = (projId: string) => {
    if (isBlueprintOutdated) {
      alert('The Stage 2 blueprint is unapproved or has changed. Please resolve blueprint updates and renew approval.');
      return;
    }

    setProjects((prev) => {
      const updated = prev.map((p) => (p.id === projId ? { ...p, isApproved: true } : p));
      const allApproved = updated.every((p) => p.isApproved);
      if (allApproved) {
        setProjectsApproved(true);
      }
      return updated;
    });

    const remainingUnapproved = projects.find((p) => p.id !== projId && !p.isApproved);
    if (remainingUnapproved) {
      setExpandedProjectId(remainingUnapproved.id);
    }
  };

  const handleContinueFromProjects = () => {
    if (isBlueprintOutdated) {
      alert('The Stage 2 blueprint is unapproved or has changed. Please resolve blueprint updates and renew approval.');
      return;
    }
    if (projects.length > 0) {
      const allApproved = projects.every((p) => p.isApproved);
      if (!allApproved) {
        alert('Please review and approve each project before continuing.');
        return;
      }
    }
    setProjectsApproved(true);
    setCurrentStep('step3_skills');
  };

  // ---------------------------------------------------------------------------
  // Step 3.5 Skills Bank Handlers
  // ---------------------------------------------------------------------------
  const handleToggleSkillInclusion = (catId: string, skillId: string) => {
    setSkillCategories((prev) =>
      prev.map((cat) =>
        cat.id === catId
          ? {
              ...cat,
              skills: cat.skills.map((s) =>
                s.id === skillId ? { ...s, isIncluded: !s.isIncluded } : s
              ),
            }
          : cat
      )
    );
    setSkillsApproved(false);
    // Dependency-aware invalidation (Amendment 5): skills edit invalidates dependent About approval
    setAboutApproved(false);
  };

  const handleApproveSkills = () => {
    if (isBlueprintOutdated) {
      alert('The Stage 2 blueprint is unapproved or has changed. Please resolve blueprint updates and renew approval.');
      return;
    }
    setSkillsApproved(true);
    setCurrentStep('step3_about_style');
  };

  // ---------------------------------------------------------------------------
  // Step 3.6.1 & 3.6.2 About Handlers
  // ---------------------------------------------------------------------------
  const handleGenerateAbout = () => {
    const draft =
      scenarioId === 'alex'
        ? generateAlexAboutDraft({
            angle: aboutAngle,
            customThesis,
            lengthBracket: aboutLength,
            anchorTitle,
          })
        : generateStage3AboutDraft({
            angle: aboutAngle,
            customThesis,
            lengthBracket: aboutLength,
            anchorTitle,
            clarificationAnswerId,
          });
    setAboutDraft(draft);
    setAboutEditText(draft.draftText);
    setIsEditingAbout(false);
    setAboutApproved(false);
    setCurrentStep('step3_about_review');
  };

  const handleSaveAboutEdit = () => {
    const trimmed = aboutEditText.trim();
    setAboutDraft((prev) => ({
      ...prev,
      draftText: trimmed,
      userEditedText: trimmed,
      charCount: trimmed.length,
      isEdited: true,
      isApproved: false,
    }));
    setIsEditingAbout(false);
    setAboutApproved(false);
  };

  const handleApproveAbout = () => {
    if (isBlueprintOutdated) {
      alert('The Stage 2 blueprint is unapproved or has changed. Please resolve blueprint updates and renew approval.');
      return;
    }
    setAboutApproved(true);
    setAboutDraft((prev) => ({ ...prev, isApproved: true }));
    setCurrentStep('step3_headline');
  };

  // ---------------------------------------------------------------------------
  // Step 3.7 Headline Handlers (Old Featured step remains excluded)
  // ---------------------------------------------------------------------------
  const handleSelectHeadline = (id: string) => {
    setSelectedHeadlineId(id);
    const chosen = headlineOptions.find((h) => h.id === id);
    if (chosen) {
      setCustomHeadlineText(chosen.headlineText);
    }
    setHeadlineApproved(false);
  };

  const handleSaveCustomHeadline = () => {
    const trimmed = customHeadlineText.trim();
    setHeadlineOptions((prev) =>
      prev.map((h) =>
        h.id === selectedHeadlineId
          ? {
              ...h,
              headlineText: trimmed,
              charCount: trimmed.length,
              isCustomEdited: true,
            }
          : h
      )
    );
    setHeadlineApproved(false);
  };

  const handleApproveHeadline = () => {
    if (isBlueprintOutdated) {
      alert('The Stage 2 blueprint is unapproved or has changed. Please resolve blueprint updates and renew approval.');
      return;
    }
    setHeadlineApproved(true);
    setShowCompletionModal(true);
  };

  const activeHeadline =
    headlineOptions.find((h) => h.id === selectedHeadlineId) || headlineOptions[0];

  const totalIncludedSkillsCount = skillCategories.reduce(
    (acc, cat) => acc + cat.skills.filter((s) => s.isIncluded).length,
    0
  );

  const allExperienceApproved =
    experienceRoles.every((r) => r.isApproved) && (experienceRoles.length > 0 ? experienceApproved : true);
  const allEducationApproved =
    educationEntries.length === 0 ? educationApproved : educationEntries.every((c) => c.isApproved) && educationApproved;
  const allCertificationsApproved =
    certificationEntries.length === 0 ? certificationsApproved : certificationEntries.every((c) => c.isApproved) && certificationsApproved;
  const allProjectsApproved =
    projects.length === 0 ? projectsApproved : projects.every((p) => p.isApproved) && projectsApproved;

  const handleProceedToStage4 = () => {
    if (onProceedToStage4) {
      const payload: Stage4Payload = {
        scenarioId,
        anchorTitle,
        headline: activeHeadline,
        aboutDraft,
        experienceRoles,
        educationEntries,
        certificationEntries,
        projects,
        skillCategories,
        pinnedSkills,
        keywordItems,
        approvals: {
          experienceApproved: allExperienceApproved,
          educationApproved: allEducationApproved,
          certificationsApproved: allCertificationsApproved,
          projectsApproved: allProjectsApproved,
          skillsBankApproved: skillsApproved,
          aboutApproved,
          headlineApproved,
        },
      };
      onProceedToStage4(payload);
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', paddingBottom: '3rem' }}>
      {/* Personal Mode Isolation Notice */}
      {isPersonalMode && (
        <div
          role="status"
          style={{
            marginBottom: '1rem',
            padding: '0.75rem 1rem',
            backgroundColor: '#f0f9ff',
            border: '1px solid #bae6fd',
            borderRadius: '6px',
            fontSize: '0.85rem',
            color: '#0369a1',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <span>ℹ</span>
          <span>
            <strong>Personal import active:</strong> Your uploaded documents remain preserved in local memory. Live AI generation for personal profiles is on hold. The production draft below runs strictly on the verified demonstration sample.
          </span>
        </div>
      )}

      {/* Scenario Indicator Banner */}
      <div
        style={{
          marginBottom: '1rem',
          padding: '0.6rem 0.85rem',
          backgroundColor: '#f5f3ff',
          border: '1px solid #ddd6fe',
          borderRadius: '6px',
          fontSize: '0.8rem',
          color: '#5b21b6',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <span>
          <strong>Sample Profile:</strong> {scenarioId === 'alex' ? alexScenarioStaticMeta.scenarioLabel : 'Maya Chen (Internal Test Fixture)'}
          <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', opacity: 0.85 }}>
            · Fictional demonstration data (2 roles, 1 degree, 2 credentials, 2 projects)
          </span>
        </span>
      </div>

      {/* Outdated Blueprint Warning Banner */}
      {isBlueprintOutdated && (
        <div
          role="alert"
          style={{
            marginBottom: '1rem',
            padding: '0.85rem 1rem',
            backgroundColor: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: '6px',
            fontSize: '0.85rem',
            color: '#92400e',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ flex: 1, minWidth: '280px' }}>
            <span>
              ⚠️ <strong>Blueprint Outdated:</strong>{' '}
              {!isBlueprintApproved
                ? 'Stage 2 blueprint is unapproved. Return to Stage 2 and approve to align drafts.'
                : 'Stage 2 blueprint has changed since drafts were produced. Custom edits are preserved, but resolution and renewed approval are required.'}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleRegenerateFromBlueprint}
              style={{ fontSize: '0.78rem', padding: '0.25rem 0.6rem' }}
            >
              Regenerate from blueprint
            </button>
            {isBlueprintApproved && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleKeepEditsAndResolve}
                style={{ fontSize: '0.78rem', padding: '0.25rem 0.6rem', backgroundColor: '#d97706', borderColor: '#b45309' }}
              >
                Keep edits &amp; resolve
              </button>
            )}
          </div>
        </div>
      )}

      {/* Persistent Stepper Bar */}
      <nav
        aria-label="Stage 3 Profile Builder Stepper"
        style={{
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid #e2e8f0',
          paddingBottom: '0.75rem',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onBackToBlueprint}
            style={{
              background: 'none',
              border: 'none',
              color: '#64748b',
              cursor: 'pointer',
              padding: 0,
              fontSize: '0.85rem',
            }}
          >
            ✓ Plan your positioning (Stage 2)
          </button>
          <span
            style={{
              fontWeight: 600,
              color: '#2563eb',
              borderBottom: '2px solid #2563eb',
              paddingBottom: '0.75rem',
              marginBottom: '-0.75rem',
            }}
          >
            Build your profile (Stage 3)
          </span>
          <button
            type="button"
            onClick={handleProceedToStage4}
            style={{
              background: 'none',
              border: 'none',
              color: '#2563eb',
              cursor: 'pointer',
              padding: 0,
              fontSize: '0.85rem',
              fontWeight: 500,
            }}
          >
            Review &amp; copy (Stage 4) ➔
          </button>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onRestartDemo}
            style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem' }}
          >
            Restart demo
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onExitDemo}
            style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem' }}
          >
            Exit demo
          </button>
        </div>
      </nav>

      {/* Sub-step Stepper Indicator (8 Steps) */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.25rem',
          fontSize: '0.78rem',
          color: '#64748b',
        }}
      >
        <span>
          BUILD YOUR PROFILE ·{' '}
          <strong>
            {currentStep === 'step3_experience' && 'STEP 3.1: EXPERIENCE'}
            {currentStep === 'step3_education' && 'STEP 3.2: EDUCATION'}
            {currentStep === 'step3_certifications' && 'STEP 3.3: CERTIFICATIONS & LICENSES'}
            {currentStep === 'step3_projects' && 'STEP 3.4: PROJECTS'}
            {currentStep === 'step3_skills' && 'STEP 3.5: SKILLS'}
            {currentStep === 'step3_about_style' && 'STEP 3.6.1: ABOUT STYLE'}
            {currentStep === 'step3_about_review' && 'STEP 3.6.2: ABOUT REVIEW'}
            {currentStep === 'step3_headline' && 'STEP 3.7: HEADLINE SELECTION'}
          </strong>
        </span>
        <span>
          {currentStep === 'step3_experience' && '1 of 8'}
          {currentStep === 'step3_education' && '2 of 8'}
          {currentStep === 'step3_certifications' && '3 of 8'}
          {currentStep === 'step3_projects' && '4 of 8'}
          {currentStep === 'step3_skills' && '5 of 8'}
          {currentStep === 'step3_about_style' && '6 of 8'}
          {currentStep === 'step3_about_review' && '7 of 8'}
          {currentStep === 'step3_headline' && '8 of 8'}
        </span>
      </div>

      {/* ========================================================================= */}
      {/* STEP 3.1: REVIEW YOUR EXPERIENCE (UNIVERSAL ACCORDION)                     */}
      {/* ========================================================================= */}
      {currentStep === 'step3_experience' && (
        <section aria-label="Step 3.1 Review Your Experience">
          <header style={{ marginBottom: '1.25rem' }}>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: '0 0 0.4rem 0', color: '#0f172a' }}>
              Review your experience
            </h1>
            <p style={{ fontSize: '0.92rem', color: '#475569', margin: '0 0 0.5rem 0' }}>
              Role-specific bullet points grounded in your career history and approved keyword allocation.
            </p>
            <details className="disclosure-details">
              <summary>View drafting details ▾</summary>
              <div className="disclosure-details-content">
                Each bullet combines verifiable source facts with keyword allocations from your Stage 2 blueprint. Up to 5 atomic skills are linked to each role.
              </div>
            </details>
          </header>

          {/* Accordion Container for Experience Roles */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
            {experienceRoles.map((role) => {
              const isExpanded = role.roleId === expandedRoleId;
              return (
                <div
                  key={role.roleId}
                  style={{
                    border: `1px solid ${isExpanded ? '#3b82f6' : '#cbd5e1'}`,
                    borderRadius: '8px',
                    backgroundColor: '#ffffff',
                    overflow: 'hidden',
                    transition: 'border-color 0.2s ease',
                  }}
                >
                  {/* Accordion Header */}
                  <div
                    onClick={() => handleToggleRole(role.roleId)}
                    style={{
                      padding: '1rem 1.25rem',
                      backgroundColor: isExpanded ? '#f8fafc' : '#ffffff',
                      borderBottom: isExpanded ? '1px solid #e2e8f0' : 'none',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      userSelect: 'none',
                    }}
                  >
                    <div>
                      <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 0.15rem 0', color: '#0f172a' }}>
                        {role.company}
                      </h2>
                      <span style={{ fontSize: '0.82rem', color: '#475569' }}>
                        {role.title} · {role.tenure}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          backgroundColor: role.isApproved ? '#f0fdf4' : '#eff6ff',
                          color: role.isApproved ? '#166534' : '#2563eb',
                          padding: '0.2rem 0.55rem',
                          borderRadius: '12px',
                          fontWeight: 600,
                        }}
                      >
                        {role.isApproved ? 'Role Approved ✓' : 'Ready for review 🟢'}
                      </span>
                      <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {isExpanded ? '▲' : '▼'}
                      </span>
                    </div>
                  </div>

                  {/* Expanded Accordion Body */}
                  {isExpanded && (
                    <div style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.25rem' }}>
                        {role.bullets.map((b, idx) => (
                          <div
                            key={b.id}
                            style={{
                              border: '1px solid #e2e8f0',
                              borderRadius: '6px',
                              padding: '0.85rem',
                              backgroundColor: '#f8fafc',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                              <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                                BULLET {idx + 1} · {b.allocatedKeywords.length > 0 ? b.allocatedKeywords.join(' · ') : 'Core responsibility'}
                              </span>
                              {editingBulletId !== b.id && (
                                <button
                                  type="button"
                                  onClick={() => handleStartEditBullet(b.id, b.draftText)}
                                  style={{
                                    background: 'none',
                                    border: 'none',
                                    color: '#2563eb',
                                    fontSize: '0.75rem',
                                    cursor: 'pointer',
                                    padding: 0,
                                  }}
                                >
                                  Edit
                                </button>
                              )}
                            </div>

                            {editingBulletId === b.id ? (
                              <div>
                                <textarea
                                  value={bulletEditText}
                                  onChange={(e) => setBulletEditText(e.target.value)}
                                  rows={3}
                                  style={{
                                    width: '100%',
                                    padding: '0.5rem',
                                    borderRadius: '4px',
                                    border: '1px solid #94a3b8',
                                    fontSize: '0.85rem',
                                    marginBottom: '0.5rem',
                                    fontFamily: 'inherit',
                                  }}
                                />
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                  <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => handleSaveBullet(role.roleId, b.id)}
                                    style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
                                  >
                                    Save changes
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => setEditingBulletId(null)}
                                    style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <p style={{ margin: '0 0 0.35rem 0', fontSize: '0.88rem', color: '#1e293b', lineHeight: 1.45 }}>
                                • {b.draftText}
                              </p>
                            )}

                            <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                              {b.originalEvidence}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Atomic Skill Tags (Max 5 per entry) */}
                      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem', marginBottom: '1.25rem' }}>
                        <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>
                          ATOMIC SKILLS LINKED TO THIS ROLE (MAX 5)
                        </span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                          {role.atomicSkillTags.slice(0, 5).map((tag) => (
                            <span
                              key={tag}
                              style={{
                                fontSize: '0.75rem',
                                backgroundColor: '#eff6ff',
                                color: '#1e40af',
                                padding: '0.15rem 0.5rem',
                                borderRadius: '4px',
                                fontWeight: 500,
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Action: Approve active entry */}
                      <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => handleApproveRole(role.roleId)}
                          style={{ fontSize: '0.85rem' }}
                        >
                          Approve role &amp; next entry ▶
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <button type="button" className="btn btn-secondary" onClick={onBackToBlueprint}>
              ◀ Back to blueprint
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                {allExperienceApproved ? 'All roles approved' : 'Review and approve each role to continue'}
              </span>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleContinueFromExperience}
                disabled={!allExperienceApproved}
                style={{ opacity: allExperienceApproved ? 1 : 0.6 }}
              >
                Continue to education ▶
              </button>
            </div>
          </footer>
        </section>
      )}

      {/* ========================================================================= */}
      {/* STEP 3.2: EDUCATION (SCREEN 3.2)                                          */}
      {/* ========================================================================= */}
      {currentStep === 'step3_education' && (
        <section aria-label="Step 3.2 Education">
          <header style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                Education
              </h1>
              <span
                style={{
                  fontSize: '0.75rem',
                  backgroundColor: allEducationApproved ? '#f0fdf4' : '#eff6ff',
                  color: allEducationApproved ? '#166534' : '#2563eb',
                  padding: '0.2rem 0.6rem',
                  borderRadius: '12px',
                  fontWeight: 600,
                }}
              >
                {educationEntries.length === 0
                  ? 'Omission Confirmed ✓'
                  : allEducationApproved
                  ? 'Education Approved ✓'
                  : 'Pending Review 🟢'}
              </span>
            </div>
            <p style={{ fontSize: '0.92rem', color: '#475569', margin: '0 0 0.5rem 0' }}>
              Review university degrees and formal academic programs grounded in your background.
            </p>
            <details className="disclosure-details">
              <summary>View education guidelines ▾</summary>
              <div className="disclosure-details-content">
                Degrees and collegiate coursework are separated from professional certificates and licenses to maintain clean LinkedIn profile structure.
              </div>
            </details>
          </header>

          {/* Sparse Scenario: Honest Empty State Card */}
          {educationEntries.length === 0 ? (
            <div
              style={{
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                padding: '2rem',
                backgroundColor: '#ffffff',
                textAlign: 'center',
                marginBottom: '1.5rem',
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎓</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a', margin: '0 0 0.4rem 0' }}>
                No education records in this sample background
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', maxWidth: '500px', margin: '0 auto 1.5rem auto' }}>
                No university degrees were provided in the sample upload. This section will remain omitted rather than populated with placeholder data.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEducationApproved(true);
                  setCurrentStep('step3_certifications');
                }}
              >
                Continue without education ▶
              </button>
            </div>
          ) : (
            /* Populated Scenario: Universal Accordion */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
              {educationEntries.map((cred) => {
                const isExpanded = cred.id === expandedEducationId;
                return (
                  <div
                    key={cred.id}
                    style={{
                      border: `1px solid ${isExpanded ? '#3b82f6' : '#cbd5e1'}`,
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      overflow: 'hidden',
                      transition: 'border-color 0.2s ease',
                    }}
                  >
                    {/* Accordion Header */}
                    <div
                      onClick={() => handleToggleEducation(cred.id)}
                      style={{
                        padding: '1rem 1.25rem',
                        backgroundColor: isExpanded ? '#f8fafc' : '#ffffff',
                        borderBottom: isExpanded ? '1px solid #e2e8f0' : 'none',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                        userSelect: 'none',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ fontSize: '1.25rem' }}>🎓</span>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                              {cred.name}
                            </h2>
                            <span
                              style={{
                                fontSize: '0.7rem',
                                backgroundColor: '#f1f5f9',
                                color: '#475569',
                                padding: '0.15rem 0.45rem',
                                borderRadius: '4px',
                                fontWeight: 500,
                              }}
                            >
                              Formal Degree
                            </span>
                          </div>
                          <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                            {cred.institution} · {cred.dateRange}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            backgroundColor: cred.isApproved ? '#f0fdf4' : '#eff6ff',
                            color: cred.isApproved ? '#166534' : '#2563eb',
                            padding: '0.2rem 0.55rem',
                            borderRadius: '12px',
                            fontWeight: 600,
                          }}
                        >
                          {cred.isApproved ? 'Approved ✓' : 'Ready for review 🟢'}
                        </span>
                        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                          {isExpanded ? '▲' : '▼'}
                        </span>
                      </div>
                    </div>

                    {/* Expanded Accordion Body */}
                    {isExpanded && (
                      <div style={{ padding: '1.25rem' }}>
                        {cred.fieldOfStudy && (
                          <div style={{ marginBottom: '0.5rem', fontSize: '0.85rem', color: '#334155' }}>
                            <strong>Field of Study:</strong> {cred.fieldOfStudy}
                          </div>
                        )}

                        <div style={{ marginBottom: '1rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                              DEGREE SUMMARY &amp; OUTCOMES
                            </span>
                            {editingEducationId !== cred.id && (
                              <button
                                type="button"
                                onClick={() => handleStartEditEducation(cred.id, cred.description || '')}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: '#2563eb',
                                  fontSize: '0.75rem',
                                  cursor: 'pointer',
                                  padding: 0,
                                }}
                              >
                                Edit description
                              </button>
                            )}
                          </div>

                          {editingEducationId === cred.id ? (
                            <div>
                              <textarea
                                value={educationEditText}
                                onChange={(e) => setEducationEditText(e.target.value)}
                                rows={3}
                                style={{
                                  width: '100%',
                                  padding: '0.5rem',
                                  borderRadius: '4px',
                                  border: '1px solid #94a3b8',
                                  fontSize: '0.85rem',
                                  marginBottom: '0.5rem',
                                  fontFamily: 'inherit',
                                }}
                              />
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                  type="button"
                                  className="btn btn-primary"
                                  onClick={() => handleSaveEducation(cred.id)}
                                  style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
                                >
                                  Save changes
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-secondary"
                                  onClick={() => setEditingEducationId(null)}
                                  style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p style={{ margin: 0, fontSize: '0.88rem', color: '#1e293b', lineHeight: 1.45 }}>
                              {cred.description}
                            </p>
                          )}
                        </div>

                        {/* Atomic Skill Tags (Max 5 per entry) */}
                        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem', marginBottom: '1.25rem' }}>
                          <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>
                            ATOMIC SKILLS LINKED TO THIS DEGREE (MAX 5)
                          </span>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                            {cred.atomicSkillTags.slice(0, 5).map((tag) => (
                              <span
                                key={tag}
                                style={{
                                  fontSize: '0.75rem',
                                  backgroundColor: '#eff6ff',
                                  color: '#1e40af',
                                  padding: '0.15rem 0.5rem',
                                  borderRadius: '4px',
                                  fontWeight: 500,
                                }}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => handleApproveEducation(cred.id)}
                            style={{ fontSize: '0.85rem' }}
                          >
                            Approve degree &amp; next entry ▶
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCurrentStep('step3_experience')}>
              ◀ Back to experience
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                {allEducationApproved ? 'Education reviewed' : 'Review and approve each education record'}
              </span>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleContinueFromEducation}
                disabled={!allEducationApproved}
                style={{ opacity: allEducationApproved ? 1 : 0.6 }}
              >
                Continue to certifications &amp; licenses ▶
              </button>
            </div>
          </footer>
        </section>
      )}

      {/* ========================================================================= */}
      {/* STEP 3.3: CERTIFICATIONS & LICENSES (SCREEN 3.3)                          */}
      {/* ========================================================================= */}
      {currentStep === 'step3_certifications' && (
        <section aria-label="Step 3.3 Certifications & Licenses">
          <header style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                Certifications &amp; licenses
              </h1>
              <span
                style={{
                  fontSize: '0.75rem',
                  backgroundColor: allCertificationsApproved ? '#f0fdf4' : '#eff6ff',
                  color: allCertificationsApproved ? '#166534' : '#2563eb',
                  padding: '0.2rem 0.6rem',
                  borderRadius: '12px',
                  fontWeight: 600,
                }}
              >
                {certificationEntries.length === 0
                  ? 'Omission Confirmed ✓'
                  : allCertificationsApproved
                  ? 'All Credentials Approved ✓'
                  : 'Pending Review 🟢'}
              </span>
            </div>
            <p style={{ fontSize: '0.92rem', color: '#475569', margin: '0 0 0.5rem 0' }}>
              Review accredited professional credentials, licenses, and continuing education certificates.
            </p>
            <details className="disclosure-details">
              <summary>View verification and link notices ▾</summary>
              <div className="disclosure-details-content">
                Certification URLs link to informational program pages rather than individual candidate verification records. External URLs are not automatically fetched.
              </div>
            </details>
          </header>

          {/* Sparse Scenario: Honest Empty State Card */}
          {certificationEntries.length === 0 ? (
            <div
              style={{
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                padding: '2rem',
                backgroundColor: '#ffffff',
                textAlign: 'center',
                marginBottom: '1.5rem',
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📜</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a', margin: '0 0 0.4rem 0' }}>
                No certification or license records in this sample background
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', maxWidth: '500px', margin: '0 auto 1.5rem auto' }}>
                No industry certifications or licenses were provided in the sample upload. This section will remain omitted rather than populated with placeholder data.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setCertificationsApproved(true);
                  setCurrentStep('step3_projects');
                }}
              >
                Continue without certifications ▶
              </button>
            </div>
          ) : (
            /* Populated Scenario: Universal Accordion */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
              {certificationEntries.map((cred) => {
                const isExpanded = cred.id === expandedCertId;
                const classLabel =
                  cred.classification === 'continuing_education'
                    ? 'Continuing Education'
                    : 'Professional Certification';
                const classIcon =
                  cred.classification === 'continuing_education' ? '📜' : '🏅';

                return (
                  <div
                    key={cred.id}
                    style={{
                      border: `1px solid ${isExpanded ? '#3b82f6' : '#cbd5e1'}`,
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      overflow: 'hidden',
                      transition: 'border-color 0.2s ease',
                    }}
                  >
                    {/* Accordion Header */}
                    <div
                      onClick={() => handleToggleCert(cred.id)}
                      style={{
                        padding: '1rem 1.25rem',
                        backgroundColor: isExpanded ? '#f8fafc' : '#ffffff',
                        borderBottom: isExpanded ? '1px solid #e2e8f0' : 'none',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                        userSelect: 'none',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ fontSize: '1.25rem' }}>{classIcon}</span>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                              {cred.name}
                            </h2>
                            <span
                              style={{
                                fontSize: '0.7rem',
                                backgroundColor: '#f1f5f9',
                                color: '#475569',
                                padding: '0.15rem 0.45rem',
                                borderRadius: '4px',
                                fontWeight: 500,
                              }}
                            >
                              {classLabel}
                            </span>
                          </div>
                          <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                            {cred.institution} · {cred.dateRange}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            backgroundColor: cred.isApproved ? '#f0fdf4' : '#eff6ff',
                            color: cred.isApproved ? '#166534' : '#2563eb',
                            padding: '0.2rem 0.55rem',
                            borderRadius: '12px',
                            fontWeight: 600,
                          }}
                        >
                          {cred.isApproved ? 'Approved ✓' : 'Ready for review 🟢'}
                        </span>
                        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                          {isExpanded ? '▲' : '▼'}
                        </span>
                      </div>
                    </div>

                    {/* Expanded Accordion Body */}
                    {isExpanded && (
                      <div style={{ padding: '1.25rem' }}>
                        {cred.fieldOfStudy && (
                          <div style={{ marginBottom: '0.5rem', fontSize: '0.85rem', color: '#334155' }}>
                            <strong>Field of Study:</strong> {cred.fieldOfStudy}
                          </div>
                        )}

                        {/* Optional imported source details (background evidence only — not a LinkedIn credential-description field) */}
                        {cred.description && (
                          <details
                            style={{
                              marginBottom: '1rem',
                              padding: '0.65rem 0.85rem',
                              backgroundColor: '#f8fafc',
                              border: '1px solid #e2e8f0',
                              borderRadius: '6px',
                              fontSize: '0.8rem',
                              color: '#64748b',
                            }}
                          >
                            <summary style={{ cursor: 'pointer', fontWeight: 500, color: '#475569' }}>
                              View imported source details (background evidence)
                            </summary>
                            <p style={{ margin: '0.45rem 0 0 0', color: '#334155', lineHeight: 1.45 }}>
                              {cred.description}
                            </p>
                          </details>
                        )}

                        {cred.verificationUrl && (
                          <div style={{ marginBottom: '1rem', fontSize: '0.8rem', color: '#475569' }}>
                            <span style={{ marginRight: '0.4rem' }}>🔗</span>
                            <a
                              href={cred.verificationUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: '#2563eb', textDecoration: 'underline' }}
                            >
                              View program information page ↗
                            </a>
                            <span style={{ marginLeft: '0.5rem', fontSize: '0.72rem', color: '#64748b' }}>
                              (Program information page only · Individual verification records held discretely)
                            </span>
                          </div>
                        )}

                        {cred.credentialId && (
                          <div style={{ marginBottom: '1rem', fontSize: '0.75rem', color: '#64748b' }}>
                            <strong>Credential ID:</strong> {cred.credentialId} (Held discretely · omitted from narrative profile)
                          </div>
                        )}

                        {/* Supported Skill Associations (Up to 5 per credential, without forcing a quota) */}
                        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem', marginBottom: '1.25rem' }}>
                          <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>
                            SUPPORTED SKILLS (UP TO 5 PER CREDENTIAL · NO FORCED QUOTA)
                          </span>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                            {cred.atomicSkillTags.slice(0, 5).map((tag) => (
                              <span
                                key={tag}
                                style={{
                                  fontSize: '0.75rem',
                                  backgroundColor: '#eff6ff',
                                  color: '#1e40af',
                                  padding: '0.15rem 0.5rem',
                                  borderRadius: '4px',
                                  fontWeight: 500,
                                }}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>


                        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => handleApproveCert(cred.id)}
                            style={{ fontSize: '0.85rem' }}
                          >
                            Approve credential &amp; next entry ▶
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCurrentStep('step3_education')}>
              ◀ Back to education
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                {allCertificationsApproved ? 'Certifications reviewed' : 'Review and approve each credential'}
              </span>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleContinueFromCertifications}
                disabled={!allCertificationsApproved}
                style={{ opacity: allCertificationsApproved ? 1 : 0.6 }}
              >
                Continue to projects ▶
              </button>
            </div>
          </footer>
        </section>
      )}

      {/* ========================================================================= */}
      {/* STEP 3.4: STANDALONE PROJECTS (UNIVERSAL ACCORDION)                       */}
      {/* ========================================================================= */}
      {currentStep === 'step3_projects' && (
        <section aria-label="Step 3.4 Standalone Projects">
          <header style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                Review standalone projects
              </h1>
              <span
                style={{
                  fontSize: '0.75rem',
                  backgroundColor: allProjectsApproved ? '#f0fdf4' : '#eff6ff',
                  color: allProjectsApproved ? '#166534' : '#2563eb',
                  padding: '0.2rem 0.6rem',
                  borderRadius: '12px',
                  fontWeight: 600,
                }}
              >
                {projects.length === 0
                  ? 'Omission Confirmed ✓'
                  : allProjectsApproved
                  ? 'All Projects Approved ✓'
                  : 'Pending Review 🟢'}
              </span>
            </div>
            <p style={{ fontSize: '0.92rem', color: '#475569', margin: '0 0 0.5rem 0' }}>
              Independent portfolio projects demonstrating practical application of key tools.
            </p>
            <details className="disclosure-details">
              <summary>View repository guidelines ▾</summary>
              <div className="disclosure-details-content">
                Project links reference demonstration repositories and are labeled sample assets. External repositories are not automatically fetched.
              </div>
            </details>
          </header>

          {/* Sparse Scenario: Honest Empty State Card */}
          {projects.length === 0 ? (
            <div
              style={{
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                padding: '2rem',
                backgroundColor: '#ffffff',
                textAlign: 'center',
                marginBottom: '1.5rem',
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📁</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a', margin: '0 0 0.4rem 0' }}>
                {stage3StaticMeta.projectsEmptyNotice}
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', maxWidth: '500px', margin: '0 auto 1.5rem auto' }}>
                No standalone portfolio project records were provided in the sample upload. This section will remain omitted rather than populated with placeholder data.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setProjectsApproved(true);
                  setCurrentStep('step3_skills');
                }}
              >
                Continue without projects ▶
              </button>
            </div>
          ) : (
            /* Populated Scenario: Universal Accordion */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
              {projects.map((proj) => {
                const isExpanded = proj.id === expandedProjectId;
                return (
                  <div
                    key={proj.id}
                    style={{
                      border: `1px solid ${isExpanded ? '#3b82f6' : '#cbd5e1'}`,
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      overflow: 'hidden',
                      transition: 'border-color 0.2s ease',
                    }}
                  >
                    {/* Accordion Header */}
                    <div
                      onClick={() => handleToggleProject(proj.id)}
                      style={{
                        padding: '1rem 1.25rem',
                        backgroundColor: isExpanded ? '#f8fafc' : '#ffffff',
                        borderBottom: isExpanded ? '1px solid #e2e8f0' : 'none',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                        userSelect: 'none',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ fontSize: '1.25rem' }}>🚀</span>
                        <div>
                          <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.15rem 0', color: '#0f172a' }}>
                            {proj.title}
                          </h2>
                          <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                            {proj.dateRange}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            backgroundColor: proj.isApproved ? '#f0fdf4' : '#eff6ff',
                            color: proj.isApproved ? '#166534' : '#2563eb',
                            padding: '0.2rem 0.55rem',
                            borderRadius: '12px',
                            fontWeight: 600,
                          }}
                        >
                          {proj.isApproved ? 'Approved ✓' : 'Ready for review 🟢'}
                        </span>
                        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                          {isExpanded ? '▲' : '▼'}
                        </span>
                      </div>
                    </div>

                    {/* Expanded Accordion Body */}
                    {isExpanded && (
                      <div style={{ padding: '1.25rem' }}>
                        <div style={{ marginBottom: '1rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                              PROJECT OVERVIEW &amp; OUTCOMES
                            </span>
                            {editingProjectId !== proj.id && (
                              <button
                                type="button"
                                onClick={() => handleStartEditProject(proj.id, proj.description)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: '#2563eb',
                                  fontSize: '0.75rem',
                                  cursor: 'pointer',
                                  padding: 0,
                                }}
                              >
                                Edit description
                              </button>
                            )}
                          </div>

                          {editingProjectId === proj.id ? (
                            <div>
                              <textarea
                                value={projectEditText}
                                onChange={(e) => setProjectEditText(e.target.value)}
                                rows={3}
                                style={{
                                  width: '100%',
                                  padding: '0.5rem',
                                  borderRadius: '4px',
                                  border: '1px solid #94a3b8',
                                  fontSize: '0.85rem',
                                  marginBottom: '0.5rem',
                                  fontFamily: 'inherit',
                                }}
                              />
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                  type="button"
                                  className="btn btn-primary"
                                  onClick={() => handleSaveProject(proj.id)}
                                  style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
                                >
                                  Save changes
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-secondary"
                                  onClick={() => setEditingProjectId(null)}
                                  style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p style={{ margin: 0, fontSize: '0.88rem', color: '#1e293b', lineHeight: 1.45 }}>
                              {proj.description}
                            </p>
                          )}
                        </div>

                        {proj.projectUrl && (
                          <div style={{ marginBottom: '1rem', fontSize: '0.8rem', color: '#475569' }}>
                            <span style={{ marginRight: '0.4rem' }}>🔗</span>
                            <a
                              href={proj.projectUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: '#2563eb', textDecoration: 'underline' }}
                            >
                              View sample repository ↗
                            </a>
                            <span style={{ marginLeft: '0.5rem', fontSize: '0.72rem', color: '#64748b' }}>
                              (Sample repository link · Informational only, not fetched automatically)
                            </span>
                          </div>
                        )}

                        {/* Atomic Skill Tags (Max 5 per entry) */}
                        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem', marginBottom: '1.25rem' }}>
                          <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>
                            ATOMIC SKILLS LINKED TO THIS PROJECT (MAX 5)
                          </span>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                            {proj.atomicSkillTags.slice(0, 5).map((tag) => (
                              <span
                                key={tag}
                                style={{
                                  fontSize: '0.75rem',
                                  backgroundColor: '#eff6ff',
                                  color: '#1e40af',
                                  padding: '0.15rem 0.5rem',
                                  borderRadius: '4px',
                                  fontWeight: 500,
                                }}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => handleApproveProject(proj.id)}
                            style={{ fontSize: '0.85rem' }}
                          >
                            Approve project &amp; next entry ▶
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCurrentStep('step3_certifications')}>
              ◀ Back to certifications &amp; licenses
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                {allProjectsApproved ? 'All projects reviewed' : 'Review and approve each project to continue'}
              </span>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleContinueFromProjects}
                disabled={!allProjectsApproved}
                style={{ opacity: allProjectsApproved ? 1 : 0.6 }}
              >
                Continue to skills ▶
              </button>
            </div>
          </footer>
        </section>
      )}

      {/* ========================================================================= */}
      {/* STEP 3.5: SKILLS (SCREEN 3.5)                                             */}
      {/* ========================================================================= */}
      {currentStep === 'step3_skills' && (
        <section aria-label="Step 3.5 Skills">
          <header style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                Skills
              </h1>
              <span
                style={{
                  fontSize: '0.75rem',
                  backgroundColor: skillsApproved ? '#f0fdf4' : '#eff6ff',
                  color: skillsApproved ? '#166534' : '#2563eb',
                  padding: '0.2rem 0.6rem',
                  borderRadius: '12px',
                  fontWeight: 600,
                }}
              >
                {skillsApproved ? 'Skills Approved ✓' : 'Pending Review'}
              </span>
            </div>
            <p style={{ fontSize: '0.92rem', color: '#475569', margin: '0 0 0.5rem 0' }}>
              Review your skills and the strengths selected in your blueprint.
            </p>
            <details className="disclosure-details">
              <summary>View pin governance details ▾</summary>
              <div className="disclosure-details-content">
                Pinned strengths are locked from your approved Stage 2 blueprint. Stage 3 does not create a second independent pin decision; changing approved pins returns to Stage 2 and requires blueprint re-approval.
              </div>
            </details>
          </header>

          {/* Top Pinned Strengths Card */}
          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '1rem 1.25rem',
              marginBottom: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1e40af' }}>
                PINNED STRENGTHS (FROM BLUEPRINT):
              </span>
              <button
                type="button"
                onClick={onBackToBlueprint}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2563eb',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  padding: 0,
                }}
              >
                Change pinned strengths in blueprint ↗
              </button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {pinnedSkills.map((pin) => (
                <span
                  key={pin.id}
                  style={{
                    backgroundColor: '#dbeafe',
                    color: '#1e40af',
                    fontSize: '0.82rem',
                    padding: '0.25rem 0.65rem',
                    borderRadius: '4px',
                    fontWeight: 600,
                  }}
                >
                  ★ {pin.keyword}
                </span>
              ))}
            </div>
          </div>

          {/* Categorized Skills List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.5rem' }}>
            {skillCategories.map((cat) => (
              <div
                key={cat.id}
                style={{
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '1.25rem',
                  backgroundColor: '#ffffff',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                    {cat.label}
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {cat.skills.filter((s) => s.isIncluded).length} of {cat.skills.length} included
                  </span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                  {cat.skills.map((skill) => (
                    <div
                      key={skill.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        padding: '0.35rem 0.65rem',
                        borderRadius: '6px',
                        border: `1px solid ${skill.isIncluded ? '#93c5fd' : '#e2e8f0'}`,
                        backgroundColor: skill.isIncluded ? '#eff6ff' : '#f8fafc',
                        fontSize: '0.8rem',
                      }}
                    >
                      <span style={{ fontWeight: skill.isPinned ? 700 : 500, color: skill.isIncluded ? '#1e3a8a' : '#94a3b8' }}>
                        {skill.isPinned ? `★ ${skill.name}` : skill.name}
                      </span>
                      <span style={{ fontSize: '0.68rem', color: '#64748b', opacity: 0.85 }}>
                        ({skill.source})
                      </span>
                      {!skill.isPinned && (
                        <button
                          type="button"
                          onClick={() => handleToggleSkillInclusion(cat.id, skill.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: skill.isIncluded ? '#dc2626' : '#2563eb',
                            fontSize: '0.7rem',
                            cursor: 'pointer',
                            padding: '0 0.2rem',
                          }}
                        >
                          {skill.isIncluded ? '✕' : '+'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCurrentStep('step3_projects')}>
              ◀ Back to projects
            </button>
            <button type="button" className="btn btn-primary" onClick={handleApproveSkills}>
              Approve skills &amp; next ▶
            </button>
          </footer>
        </section>
      )}

      {/* ========================================================================= */}
      {/* STEP 3.6.1: ABOUT STYLE PREFERENCES (SCREEN 3.6.1)                         */}
      {/* ========================================================================= */}
      {currentStep === 'step3_about_style' && (
        <section aria-label="Step 3.6.1 About Style Preferences">
          <header style={{ marginBottom: '1.25rem' }}>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: '0 0 0.4rem 0', color: '#0f172a' }}>
              Choose your About section style
            </h1>
            <p style={{ fontSize: '0.92rem', color: '#475569', margin: '0 0 0.75rem 0' }}>
              Select a narrative angle and target length bracket to guide drafting.
            </p>
          </header>

          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.75rem' }}>
              Narrative Angle:
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
              {[
                {
                  key: 'operational_depth' as const,
                  label: 'Operational Depth',
                  desc: 'Focuses on rigorous analytical architecture, execution, and quantifiable business impact.',
                },
                {
                  key: 'cross_functional' as const,
                  label: 'Cross-Functional Collaboration',
                  desc: 'Highlights bridging the gap between technical data engineering and executive stakeholders.',
                },
                {
                  key: 'hybrid_bridge' as const,
                  label: 'Hybrid Bridge',
                  desc: 'Emphasizes dual-strength positioning, combining academic foundations with commercial insights.',
                },
                {
                  key: 'custom_thesis' as const,
                  label: 'Custom Thesis',
                  desc: 'Write your own opening positioning statement; our generator weaves in verified credentials.',
                },
              ].map((opt) => (
                <div
                  key={opt.key}
                  onClick={() => setAboutAngle(opt.key)}
                  style={{
                    border: `1px solid ${aboutAngle === opt.key ? '#2563eb' : '#cbd5e1'}`,
                    borderRadius: '8px',
                    padding: '1rem',
                    backgroundColor: aboutAngle === opt.key ? '#eff6ff' : '#ffffff',
                    cursor: 'pointer',
                  }}
                >
                  <strong style={{ display: 'block', fontSize: '0.9rem', color: '#0f172a', marginBottom: '0.25rem' }}>
                    {opt.label}
                  </strong>
                  <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b', lineHeight: 1.4 }}>
                    {opt.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {aboutAngle === 'custom_thesis' && (
            <div
              style={{
                marginBottom: '1.5rem',
                padding: '1rem',
                backgroundColor: '#f8fafc',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
              }}
            >
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#1e293b', marginBottom: '0.35rem' }}>
                Your custom opening thesis (1–2 sentences):
              </label>
              <textarea
                value={customThesis}
                onChange={(e) => setCustomThesis(e.target.value)}
                placeholder="e.g. As a senior data analyst, I believe data is only as valuable as the decisions it enables..."
                rows={2}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  borderRadius: '4px',
                  border: '1px solid #94a3b8',
                  fontSize: '0.85rem',
                  fontFamily: 'inherit',
                }}
              />
            </div>
          )}

          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.75rem' }}>
              Target Length / Density:
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
              {[
                { key: 'concise' as const, label: 'Concise & Punchy', range: '1,100–1,400 chars' },
                { key: 'balanced' as const, label: 'Balanced Executive', range: '1,500–1,800 chars' },
                { key: 'deep' as const, label: 'Deep / Detailed', range: '1,900–2,200 chars' },
              ].map((b) => (
                <div
                  key={b.key}
                  onClick={() => setAboutLength(b.key)}
                  style={{
                    border: `1px solid ${aboutLength === b.key ? '#2563eb' : '#cbd5e1'}`,
                    borderRadius: '8px',
                    padding: '0.85rem',
                    backgroundColor: aboutLength === b.key ? '#eff6ff' : '#ffffff',
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  <strong style={{ display: 'block', fontSize: '0.88rem', color: '#0f172a' }}>
                    {b.label}
                  </strong>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{b.range}</span>
                </div>
              ))}
            </div>
          </div>

          <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCurrentStep('step3_skills')}>
              ◀ Back to skills
            </button>
            <button type="button" className="btn btn-primary" onClick={handleGenerateAbout}>
              Generate About draft ▶
            </button>
          </footer>
        </section>
      )}

      {/* ========================================================================= */}
      {/* STEP 3.6.2: ABOUT DRAFT REVIEW (SCREEN 3.6.2)                             */}
      {/* ========================================================================= */}
      {currentStep === 'step3_about_review' && (
        <section aria-label="Step 3.6.2 About Draft Review">
          <header style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                Review your About section
              </h1>
              <span
                style={{
                  fontSize: '0.75rem',
                  backgroundColor: aboutApproved ? '#f0fdf4' : '#eff6ff',
                  color: aboutApproved ? '#166534' : '#2563eb',
                  padding: '0.2rem 0.6rem',
                  borderRadius: '12px',
                  fontWeight: 600,
                }}
              >
                {aboutApproved ? 'About Approved ✓' : 'Pending Review'}
              </span>
            </div>
            <p style={{ fontSize: '0.92rem', color: '#475569', margin: '0 0 0.5rem 0' }}>
              Inspect your drafted summary, dynamic character count, and desktop fold preview.
            </p>
          </header>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              padding: '0.65rem 1rem',
              marginBottom: '1rem',
              fontSize: '0.8rem',
            }}
          >
            <span>
              <strong>Angle:</strong> {aboutDraft.angle.replace('_', ' ')} · <strong>Bracket:</strong> {aboutDraft.lengthBracket}
            </span>
            <span style={{ fontWeight: 600, color: aboutDraft.charCount <= 2600 ? '#166534' : '#dc2626' }}>
              {aboutDraft.charCount} characters (LinkedIn max 2,600)
            </span>
          </div>

          <div
            style={{
              padding: '0.5rem 0.75rem',
              backgroundColor: '#fffbeb',
              border: '1px solid #fef3c7',
              borderRadius: '6px',
              fontSize: '0.75rem',
              color: '#92400e',
              marginBottom: '1rem',
            }}
          >
            📍 <strong>Desktop Fold Notice:</strong> Approximate LinkedIn desktop fold cutoff occurs around ~300 characters (appearance varies by device and viewport). The opening paragraph serves as your primary hook.
          </div>

          <div
            style={{
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              padding: '1.25rem',
              backgroundColor: '#ffffff',
              marginBottom: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569' }}>
                ABOUT DRAFT TEXT
              </span>
              {!isEditingAbout && (
                <button
                  type="button"
                  onClick={() => setIsEditingAbout(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#2563eb',
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  ✎ Edit draft
                </button>
              )}
            </div>

            {isEditingAbout ? (
              <div>
                <textarea
                  value={aboutEditText}
                  onChange={(e) => setAboutEditText(e.target.value)}
                  rows={10}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '6px',
                    border: '1px solid #94a3b8',
                    fontSize: '0.88rem',
                    lineHeight: 1.5,
                    fontFamily: 'inherit',
                    marginBottom: '0.75rem',
                  }}
                />
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSaveAboutEdit}
                    style={{ fontSize: '0.78rem', padding: '0.25rem 0.65rem' }}
                  >
                    Save changes
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setIsEditingAbout(false)}
                    style={{ fontSize: '0.78rem', padding: '0.25rem 0.65rem' }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div
                style={{
                  fontSize: '0.9rem',
                  color: '#1e293b',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {aboutDraft.draftText}
              </div>
            )}
          </div>

          <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCurrentStep('step3_about_style')}>
              ◀ Back to style options
            </button>
            <button type="button" className="btn btn-primary" onClick={handleApproveAbout}>
              Approve About &amp; next ▶
            </button>
          </footer>
        </section>
      )}

      {/* ========================================================================= */}
      {/* STEP 3.7: HEADLINE SELECTION (SCREEN 3.7)                                  */}
      {/* ========================================================================= */}
      {currentStep === 'step3_headline' && (
        <section aria-label="Step 3.7 Headline Selection">
          <header style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                Headline selection
              </h1>
              <span
                style={{
                  fontSize: '0.75rem',
                  backgroundColor: headlineApproved ? '#f0fdf4' : '#eff6ff',
                  color: headlineApproved ? '#166534' : '#2563eb',
                  padding: '0.2rem 0.6rem',
                  borderRadius: '12px',
                  fontWeight: 600,
                }}
              >
                {headlineApproved ? 'Headline Approved ✓' : 'Pending Review'}
              </span>
            </div>
            <p style={{ fontSize: '0.92rem', color: '#475569', margin: '0 0 0.5rem 0' }}>
              Search-optimized headlines strictly starting with your approved target title (<strong>{anchorTitle}</strong>).
            </p>
            <details className="disclosure-details">
              <summary>View headline format details ▾</summary>
              <div className="disclosure-details-content">
                Note: The old Featured section step remains excluded. This step focuses entirely on your primary search headline to maximize recruiter visibility within the 220-character limit.
              </div>
            </details>
          </header>

          {/* Headline Options Radio Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem' }}>
            {headlineOptions.map((opt) => (
              <label
                key={opt.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  padding: '1rem',
                  borderRadius: '6px',
                  border: `1px solid ${selectedHeadlineId === opt.id ? '#2563eb' : '#cbd5e1'}`,
                  backgroundColor: selectedHeadlineId === opt.id ? '#eff6ff' : '#ffffff',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="radio"
                  name="headline-option"
                  value={opt.id}
                  checked={selectedHeadlineId === opt.id}
                  onChange={() => handleSelectHeadline(opt.id)}
                  style={{ marginTop: '0.25rem' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                      OPTION {opt.id.toUpperCase()}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: opt.charCount <= 220 ? '#166534' : '#dc2626' }}>
                      {opt.charCount} / 220 chars
                    </span>
                  </div>
                  <div style={{ fontSize: '0.9rem', color: '#0f172a', fontWeight: 500, lineHeight: 1.4 }}>
                    {opt.headlineText}
                  </div>
                </div>
              </label>
            ))}
          </div>

          {/* Inline Edit for Selected Headline */}
          <div
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              padding: '1rem',
              backgroundColor: '#f8fafc',
              marginBottom: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#334155' }}>
                Refine selected headline:
              </span>
              <span style={{ fontSize: '0.72rem', color: customHeadlineText.length <= 220 ? '#166534' : '#dc2626' }}>
                {customHeadlineText.length} / 220
              </span>
            </div>
            <textarea
              value={customHeadlineText}
              onChange={(e) => setCustomHeadlineText(e.target.value)}
              rows={2}
              style={{
                width: '100%',
                padding: '0.5rem',
                borderRadius: '4px',
                border: '1px solid #94a3b8',
                fontSize: '0.85rem',
                fontFamily: 'inherit',
                marginBottom: '0.5rem',
              }}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleSaveCustomHeadline}
              style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem' }}
            >
              Apply headline edits
            </button>
          </div>

          <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCurrentStep('step3_about_review')}>
              ◀ Back to About review
            </button>
            <button type="button" className="btn btn-primary" onClick={handleApproveHeadline}>
              Use this headline &amp; complete Stage 3 ▶
            </button>
          </footer>
        </section>
      )}

      {/* ========================================================================= */}
      {/* HONEST STAGE 4 COMPLETION MODAL                                           */}
      {/* ========================================================================= */}
      {showCompletionModal && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '8px',
              maxWidth: '650px',
              width: '100%',
              padding: '1.75rem',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                Stage 3 Profile Construction Complete ✓
              </h2>
              <span style={{ fontSize: '0.75rem', backgroundColor: '#f0fdf4', color: '#166534', padding: '0.2rem 0.5rem', borderRadius: '4px', fontWeight: 600 }}>
                All Sections Approved
              </span>
            </div>

            <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '1.25rem', lineHeight: 1.45 }}>
              Your LinkedIn profile sections have been generated and approved according to your blueprint. Stage 4 (Final profile review &amp; copy controls) is currently on hold.
            </p>

            {/* Approved Profile Summary Preview */}
            <div
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                padding: '1rem',
                fontSize: '0.82rem',
                maxHeight: '300px',
                overflowY: 'auto',
                marginBottom: '1.25rem',
              }}
            >
              <div style={{ marginBottom: '0.75rem' }}>
                <strong style={{ color: '#0f172a', display: 'block', fontSize: '0.8rem' }}>CANDIDATE &amp; HEADLINE:</strong>
                <div style={{ color: '#1e293b' }}>
                  <strong>{scenarioId === 'alex' ? 'Alex Rivera' : 'Maya Chen'}</strong> · {activeHeadline.headlineText}
                </div>
              </div>

              <div style={{ marginBottom: '0.75rem' }}>
                <strong style={{ color: '#0f172a', display: 'block', fontSize: '0.8rem' }}>EXPERIENCE:</strong>
                <div style={{ color: '#334155' }}>
                  {experienceRoles.map((r) => (
                    <div key={r.roleId} style={{ marginTop: '0.25rem' }}>
                      • <strong>{r.company}</strong> ({r.title}) — {r.bullets.length} bullets approved
                    </div>
                  ))}
                </div>
              </div>

              {educationEntries.length > 0 ? (
                <div style={{ marginBottom: '0.75rem' }}>
                  <strong style={{ color: '#0f172a', display: 'block', fontSize: '0.8rem' }}>EDUCATION:</strong>
                  <div style={{ color: '#334155' }}>
                    {educationEntries.map((c) => (
                      <div key={c.id} style={{ marginTop: '0.25rem' }}>
                        • {c.name} ({c.institution})
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ marginBottom: '0.75rem', color: '#64748b' }}>
                  <strong style={{ color: '#0f172a', display: 'block', fontSize: '0.8rem' }}>EDUCATION:</strong>
                  Omitted (truthful empty state)
                </div>
              )}

              {certificationEntries.length > 0 ? (
                <div style={{ marginBottom: '0.75rem' }}>
                  <strong style={{ color: '#0f172a', display: 'block', fontSize: '0.8rem' }}>CERTIFICATIONS &amp; LICENSES:</strong>
                  <div style={{ color: '#334155' }}>
                    {certificationEntries.map((c) => (
                      <div key={c.id} style={{ marginTop: '0.25rem' }}>
                        • {c.name} ({c.institution})
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ marginBottom: '0.75rem', color: '#64748b' }}>
                  <strong style={{ color: '#0f172a', display: 'block', fontSize: '0.8rem' }}>CERTIFICATIONS &amp; LICENSES:</strong>
                  Omitted (truthful empty state)
                </div>
              )}

              {projects.length > 0 ? (
                <div style={{ marginBottom: '0.75rem' }}>
                  <strong style={{ color: '#0f172a', display: 'block', fontSize: '0.8rem' }}>STANDALONE PROJECTS:</strong>
                  <div style={{ color: '#334155' }}>
                    {projects.map((p) => (
                      <div key={p.id} style={{ marginTop: '0.25rem' }}>
                        • {p.title} ({p.dateRange})
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ marginBottom: '0.75rem', color: '#64748b' }}>
                  <strong style={{ color: '#0f172a', display: 'block', fontSize: '0.8rem' }}>STANDALONE PROJECTS:</strong>
                  Omitted (truthful empty state)
                </div>
              )}

              <div style={{ marginBottom: '0.75rem' }}>
                <strong style={{ color: '#0f172a', display: 'block', fontSize: '0.8rem' }}>SKILLS:</strong>
                <div style={{ color: '#475569' }}>
                  {totalIncludedSkillsCount} skills included · Pinned: {pinnedSkills.map((p) => p.keyword).join(', ')}
                </div>
              </div>

              <div>
                <strong style={{ color: '#0f172a', display: 'block', fontSize: '0.8rem' }}>ABOUT SUMMARY:</strong>
                <div style={{ color: '#475569', fontSize: '0.78rem', whiteSpace: 'pre-wrap' }}>
                  {aboutDraft.draftText.slice(0, 200)}... ({aboutDraft.charCount} chars)
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowCompletionModal(false)}
              >
                Back to Stage 3 review
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setShowCompletionModal(false);
                  handleProceedToStage4();
                }}
              >
                Review &amp; copy profile (Stage 4) ➔
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
