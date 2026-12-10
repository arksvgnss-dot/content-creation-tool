import React, { useState, useRef } from 'react';
import { Typography, Alert, Button, App } from 'antd';
import { KeyOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSettings } from '../context/SettingsContext';
import { ContentForm } from '../components/Create/ContentForm';
import { GenerationProgress } from '../components/Create/GenerationProgress';
import { ResultsContainer } from '../components/Results/ResultsContainer';
import {
  ContentFormData,
  SkillProgressState,
  SkillErrorState,
  SkillName,
} from '../types';
import { GenerationResult } from '../types/skills';
import { runFullCampaignOrchestrator, retrySingleSkill } from '../agent/orchestrator';

const { Text } = Typography;

export const CreatePage: React.FC = () => {
  const { message } = App.useApp();
  const { settings, hasConfiguredProvider, isLoaded } = useSettings();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [currentInput, setCurrentInput] = useState<ContentFormData | null>(null);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [retryingSkill, setRetryingSkill] = useState<SkillName | null>(null);

  const [progress, setProgress] = useState<SkillProgressState>({
    trendScout: 'pending',
    platformStrategist: 'pending',
    contentArchitect: 'pending',
    timingOptimizer: 'pending',
    engagementPredictor: 'pending',
  });

  const [errors, setErrors] = useState<SkillErrorState>({});
  const abortControllerRef = useRef<AbortController | null>(null);
  const pipelineSectionRef = useRef<HTMLDivElement | null>(null);

  const handleStartGeneration = async (formData: ContentFormData) => {
    if (!hasConfiguredProvider || settings.simulationMode) {
      message.info('Running in Interactive Demo Simulation Mode. (Connect an API key in Settings for live LLM inference)');
    }

    setLoading(true);
    setCurrentInput(formData);
    setResult(null);
    setErrors({});
    setProgress({
      trendScout: 'pending',
      platformStrategist: 'pending',
      contentArchitect: 'pending',
      timingOptimizer: 'pending',
      engagementPredictor: 'pending',
    });

    setTimeout(() => {
      pipelineSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const generated = await runFullCampaignOrchestrator(
        formData,
        settings,
        {
          onProgress: (newProgress, newErrors) => {
            setProgress(newProgress);
            setErrors(newErrors);
          },
        },
        abortController.signal
      );

      setResult(generated);
      message.success('Campaign strategy synthesized successfully!');
    } catch (err: any) {
      if (err.message?.includes('cancelled')) {
        message.info('Generation cancelled.');
      } else {
        console.error('Generation failure:', err);
        message.error(err.message || 'Failed to complete strategy generation.');
      }
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setLoading(false);
      abortControllerRef.current = null;
      message.info('Generation process cancelled.');
    }
  };

  const handleRetrySkill = async (skillName: SkillName) => {
    if (!result) return;
    setRetryingSkill(skillName);
    try {
      const updated = await retrySingleSkill(skillName, result, settings);
      setResult(updated);
      message.success(`Successfully refreshed ${skillName}!`);
    } catch (err: any) {
      message.error(`Retry failed: ${err.message || 'Unknown error'}`);
    } finally {
      setRetryingSkill(null);
    }
  };

  const handleRegenerateWithImprovements = () => {
    if (!result?.engagementPredictor?.topImprovements || !currentInput) return;

    const improvementDirectives = result.engagementPredictor.topImprovements
      .map((imp) => `Fix: ${imp.fix}`)
      .join('; ');

    const updatedFormData: ContentFormData = {
      ...currentInput,
      feedbackInstruction: improvementDirectives,
    };

    handleStartGeneration(updatedFormData);
  };

  const handleRefineWithFeedback = (feedbackText: string) => {
    if (!currentInput || !feedbackText.trim()) return;
    const updatedFormData: ContentFormData = {
      ...currentInput,
      feedbackInstruction: feedbackText.trim(),
    };
    handleStartGeneration(updatedFormData);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Zero-Friction Evaluation Notice */}
      {isLoaded && (!hasConfiguredProvider || settings.simulationMode) && (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 24, borderRadius: 14 }}
          message="Zero-Friction Evaluation: Interactive Demo Simulation Active"
          description={
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Every workflow runs end-to-end right now with no API key needed. Add Google Gemini, OpenAI, Anthropic Claude, or Copilot keys in Settings anytime for live LLM responses.
              </Text>
              <Button
                size="small"
                type="primary"
                className="apple-button-primary"
                icon={<KeyOutlined />}
                onClick={() => navigate('/settings')}
                style={{ height: 32 }}
              >
                Configure BYOK Keys
              </Button>
            </div>
          }
        />
      )}

      {/* Input Form with Glassmorphism */}
      <ContentForm
        initialValues={currentInput || undefined}
        loading={loading}
        onSubmit={handleStartGeneration}
        onReset={() => {
          setResult(null);
          setCurrentInput(null);
        }}
      />

      {/* Anchor for Smooth Scroll */}
      <div ref={pipelineSectionRef} />

      {/* Generation Progress Indicator */}
      {loading && (
        <GenerationProgress
          progress={progress}
          errors={errors}
          onCancel={handleCancel}
        />
      )}

      {/* Output Results Container */}
      {result && (
        <ResultsContainer
          result={result}
          onRegenerateAll={() => currentInput && handleStartGeneration(currentInput)}
          onRetrySkill={handleRetrySkill}
          onRegenerateWithImprovements={handleRegenerateWithImprovements}
          onRefineWithFeedback={handleRefineWithFeedback}
          retryingSkill={retryingSkill}
        />
      )}
    </motion.div>
  );
};
