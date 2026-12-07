import { Button, Dropdown, type MenuProps } from 'antd';
import { DownloadOutlined, DownOutlined } from '@ant-design/icons';
import { useTranslationFn } from '@/hooks';
import { useExportFileManifest } from '@/hooks/useExportFileManifest';
import { useStudyDataDownload, type StudyDataFormat } from '@/hooks/useStudyDataDownload';

/** PCGL-only: downloads for the selected study (dataset): its file manifest, or its data as ZIP or XLSX. */
const DatasetGetStudyDataButton = () => {
  const t = useTranslationFn();
  const { exportFileManifest, isExportingFileManifest } = useExportFileManifest(true);
  const { downloadStudyData, isDownloadingStudyData } = useStudyDataDownload();

  const items: MenuProps['items'] = [
    { key: 'manifest', label: t('dataset.study_data.manifest') },
    { key: 'zip', label: t('dataset.study_data.zip') },
    { key: 'xlsx', label: t('dataset.study_data.xlsx') },
  ];

  const onClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'manifest') exportFileManifest();
    else downloadStudyData(key as StudyDataFormat);
  };

  return (
    <Dropdown menu={{ items, onClick }} trigger={['click']}>
      <Button
        icon={<DownloadOutlined aria-hidden="true" />}
        className="flex-1"
        loading={isExportingFileManifest || isDownloadingStudyData}
      >
        {t('dataset.study_data.button')}
        <DownOutlined aria-hidden="true" />
      </Button>
    </Dropdown>
  );
};

export default DatasetGetStudyDataButton;
