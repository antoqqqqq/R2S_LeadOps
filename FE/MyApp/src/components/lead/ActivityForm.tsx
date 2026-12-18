import { useState } from 'react';
import { View } from 'react-native';
import { ActivityContentInput } from '../activity/ActivityContentInput';
import { ActivityResultSelector } from '../activity/ActivityResultSelector';
import { ActivityTypeSelector } from '../activity/ActivityTypeSelector';
import { FormFooter } from '../activity/FormFooter';
import { NextActionForm, type NextActionValues } from '../activity/NextActionForm';
import type { ApiActivityResult, ApiActivityType, ApiCreateActivityRequest } from '../../types/api';

export type ActivityFormValues = ApiCreateActivityRequest;

type Props = {
  loading?: boolean;
  onSubmit: (values: ActivityFormValues) => void;
  onCancel: () => void;
};

const tomorrow = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(9, 0, 0, 0);
  return date;
};

export function ActivityForm({ loading, onSubmit, onCancel }: Props) {
  const [activityType, setActivityType] = useState<ApiActivityType>('CALL');
  const [result, setResult] = useState<ApiActivityResult>('CONNECTED');
  const [content, setContent] = useState('');
  const [contentError, setContentError] = useState<string>();
  const [nextActionError, setNextActionError] = useState<string>();
  const [nextAction, setNextAction] = useState<NextActionValues>({
    enabled: false,
    at: tomorrow(),
    title: '',
  });

  const submit = () => {
    const trimmedContent = content.trim();
    if (!trimmedContent) {
      setContentError('Nhập nội dung chăm sóc.');
      return;
    }
    if (trimmedContent.length > 2000) {
      setContentError('Nội dung tối đa 2.000 ký tự.');
      return;
    }
    if (nextAction.enabled && !nextAction.title.trim()) {
      setNextActionError('Nhập nội dung lịch chăm sóc tiếp theo.');
      return;
    }

    setContentError(undefined);
    setNextActionError(undefined);
    onSubmit({
      activityType,
      result,
      content: trimmedContent,
      nextAction: nextAction.enabled ? nextAction.title.trim() : null,
      nextActionAt: nextAction.enabled ? nextAction.at.toISOString() : null,
    });
  };

  return (
    <View>
      <ActivityTypeSelector value={activityType} onChange={setActivityType} />
      <ActivityResultSelector value={result} onChange={setResult} />
      <ActivityContentInput
        value={content}
        onChangeText={(value) => {
          setContent(value);
          if (value.trim()) setContentError(undefined);
        }}
        error={contentError}
      />
      <NextActionForm
        value={nextAction}
        onChange={(value) => {
          setNextAction(value);
          if (value.title.trim()) setNextActionError(undefined);
        }}
        error={nextActionError}
      />
      <FormFooter loading={loading} onCancel={onCancel} onSubmit={submit} />
    </View>
  );
}
