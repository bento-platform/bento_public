import type { ReactNode } from 'react';
import { Button, Dropdown, Popover, theme, type MenuProps } from 'antd';
import { DownloadOutlined, DownOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { useTranslationFn } from '@/hooks';
import { useExportFileManifest } from '@/hooks/useExportFileManifest';
import { useStudyDataDownload, type StudyDataFormat } from '@/hooks/useStudyDataDownload';

/**
 * antd stacks nested popups only when a parent (e.g. a Modal) publishes a z-index. A top-level Dropdown does not, so a
 * Popover inside it falls back to its default (base + 30), below the Dropdown's default (base + 50). This puts the
 * Popover above the Dropdown.
 */
const ABOVE_DROPDOWN_OFFSET = 70;

/** Group title with an info icon whose popover explains the group and links to the PCGL help guides. */
const GroupTitle = ({ title, info }: { title: string; info: string }) => {
  const t = useTranslationFn();
  const { token } = theme.useToken();
  const content: ReactNode = (
    <div className="max-w-64">
      <p className="m-0">{info}</p>
      <a href={t('footer.href.helpGuides')} target="_blank" rel="noopener noreferrer">
        {t('dataset.study_data.more_info')}
      </a>
    </div>
  );
  return (
    <span>
      {title}{' '}
      <Popover
        content={content}
        trigger={['hover', 'focus']}
        placement="top"
        zIndex={token.zIndexPopupBase + ABOVE_DROPDOWN_OFFSET}
      >
        <InfoCircleOutlined tabIndex={0} role="button" aria-label={title} />
      </Popover>
    </span>
  );
};

/** PCGL-only: downloads for the selected study (dataset): its file manifest, or its data as ZIP or XLSX. */
const DatasetGetStudyDataButton = () => {
  const t = useTranslationFn();
  const { exportFileManifest, isExportingFileManifest } = useExportFileManifest(true);
  const { downloadStudyData, isDownloadingStudyData } = useStudyDataDownload();

  const items: MenuProps['items'] = [
    {
      type: 'group',
      key: 'downloads',
      label: (
        <GroupTitle
          title={t('dataset.study_data.group_downloads')}
          info={t('dataset.study_data.group_downloads_info')}
        />
      ),
      children: [
        { key: 'zip', label: t('dataset.study_data.zip') },
        { key: 'xlsx', label: t('dataset.study_data.xlsx') },
      ],
    },
    { type: 'divider' },
    {
      type: 'group',
      key: 'manifests',
      label: (
        <GroupTitle title={t('dataset.study_data.group_manifest')} info={t('dataset.study_data.group_manifest_info')} />
      ),
      children: [{ key: 'manifest', label: t('dataset.study_data.manifest') }],
    },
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
