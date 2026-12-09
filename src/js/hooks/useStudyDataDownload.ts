import { useCallback, useState } from 'react';
import { message } from 'antd';

import { studyDataUrl } from '@/constants/configConstants';
import { useSelectedScope } from '@/features/metadata/hooks';
import { useTranslationFn } from '@/hooks';

export type StudyDataFormat = 'zip' | 'xlsx';

/**
 * Downloads the selected study's data. The route answers with a redirect to object storage, so we first ask it without
 * following the redirect: errors are then shown as a message, instead of the browser navigating to the error response.
 * @returns The download callback, and whether a download is being prepared
 */
export const useStudyDataDownload = () => {
  const [isDownloadingStudyData, setIsDownloadingStudyData] = useState(false);
  const t = useTranslationFn();
  const {
    scope: { project, dataset },
  } = useSelectedScope();

  const downloadStudyData = useCallback(
    async (format: StudyDataFormat) => {
      if (!project || !dataset) return;
      setIsDownloadingStudyData(true);
      const url = studyDataUrl(project, dataset, format);
      try {
        const res = await fetch(url, { method: 'HEAD', redirect: 'manual' });
        if (res.type === 'opaqueredirect') {
          window.location.assign(url);
        } else {
          message.error(t(res.status === 404 ? 'dataset.study_data.not_available' : 'dataset.study_data.error'));
        }
      } catch {
        message.error(t('dataset.study_data.error'));
      } finally {
        setIsDownloadingStudyData(false);
      }
    },
    [t, project, dataset]
  );

  return { downloadStudyData, isDownloadingStudyData };
};
