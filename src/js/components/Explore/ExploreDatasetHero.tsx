import { Fragment, type HTMLProps, type ReactNode } from 'react';
import { Button, Flex, Popover, Typography } from 'antd';
import {
  CalendarOutlined,
  DatabaseOutlined,
  SafetyOutlined,
  SolutionOutlined,
  TagOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import clsx from 'clsx';

import { APPLY_FOR_ACCESS_URL, PCGL_MODE } from '@/config';

import { useTranslationFn } from '@/hooks';
import { useSelectedScope } from '@/features/metadata/hooks';
import { useNavigateToSameScopeUrl } from '@/hooks/navigation';
import { useDatasetAccess } from '@/hooks/useDatasetAccess';
import { getLeads } from '@/features/catalogue/utils';
import type { Dataset } from '@/types/dataset';
import { BentoRoute } from '@/types/routes';

import StatusBadge from '@Util/StatusBadge';
import InteractableText from '@Util/InteractableText';
import DatasetDescription from '@/components/Provenance/DatasetProvenance/DatasetDescription';
import { PersonCard } from '@/components/Provenance/DatasetProvenance/bits';
import DatasetApplyForAccessButton from '@Util/DatasetApplyForAccessButton';
import DatasetGetStudyDataButton from '@Util/DatasetGetStudyDataButton';

type RecordRow = { icon: ReactNode; label: string; value: ReactNode };

export const DatasetProvenanceSummary = ({
  dataset,
  inDatasetCard,
  className,
  ...props
}: HTMLProps<HTMLDListElement> & { dataset: Dataset; inDatasetCard?: boolean }) => {
  const t = useTranslationFn();
  const { isSoleDataset } = useSelectedScope();

  const statusContextLabel = dataset.study_context ?? null;

  // PCGL Data Access Committee identifier
  const dacId = dataset.pcgl_dac_id;

  const leads = getLeads(dataset);

  const rows: RecordRow[] = [];
  if (leads.length) {
    rows.push({
      icon: <TeamOutlined aria-hidden="true" />,
      label: t('provenance.record.lead', { count: leads.length }),
      value: (
        <span>
          {leads.map((lead, i) => (
            <Fragment key={lead.name}>
              {i > 0 && ', '}
              <Popover
                placement="bottomLeft"
                classNames={{ container: 'explore-hero-lead-popover' }}
                content={<PersonCard person={lead} compact />}
              >
                <InteractableText className="explore-hero-lead cursor-pointer" tabIndex={0}>
                  {lead.name}
                </InteractableText>
              </Popover>
            </Fragment>
          ))}
        </span>
      ),
    });
  }
  if (dataset.version) {
    rows.push({ icon: <TagOutlined aria-hidden="true" />, label: t('provenance.version'), value: dataset.version });
  }
  if (dataset.release_date) {
    rows.push({
      icon: <CalendarOutlined aria-hidden="true" />,
      label: t('provenance.released'),
      value: dataset.release_date,
    });
  }
  if (dataset.last_modified) {
    rows.push({
      icon: <CalendarOutlined aria-hidden="true" />,
      label: t('provenance.record.last_modified'),
      value: dataset.last_modified,
    });
  }
  if (dataset.privacy && !inDatasetCard) {
    rows.push({
      icon: <SafetyOutlined aria-hidden="true" />,
      label: t('provenance.record.access'),
      value: dataset.privacy,
    });
  }
  if ((statusContextLabel || dataset.study_status) && !inDatasetCard) {
    rows.push({
      icon: <SolutionOutlined aria-hidden="true" />,
      label: t('provenance.record.status'),
      value: (
        <>
          {statusContextLabel}
          {dataset.study_status && <StatusBadge status={dataset.study_status} />}
        </>
      ),
    });
  }
  if (!isSoleDataset) {
    // If we have a fixed dataset, don't bother showing the dataset internal identifier as the user won't need it.
    rows.push({
      icon: <DatabaseOutlined aria-hidden="true" />,
      label: t('Identifier'),
      value: (
        <Typography.Text className="font-mono text-xs break-all" copyable={{ text: dataset.identifier }}>
          {dataset.identifier}
        </Typography.Text>
      ),
    });
  }
  if (dacId) {
    rows.push({
      icon: <UserOutlined aria-hidden="true" />,
      label: t('provenance.record.dac_id'),
      value: (
        <Typography.Text className="font-mono text-xs break-all" copyable={{ text: dacId }}>
          {dacId}
        </Typography.Text>
      ),
    });
  }

  return (
    <dl className={clsx(className, 'explore-hero-record-list')} {...props}>
      {rows.map((row) => (
        <div className="explore-hero-record-row" key={row.label}>
          {row.icon}
          <dt className="explore-hero-record-label">{row.label}</dt>
          <dd className="explore-hero-record-value">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
};

const ExploreDatasetHero = ({ dataset }: { dataset: Dataset }) => {
  const t = useTranslationFn();
  const navigateToSameScopeUrl = useNavigateToSameScopeUrl();

  // In PCGL mode (always a dataset scope here), hasAccess means download:metadata, i.e. the user can get the study data.
  const { hasAccess, hasAttempted } = useDatasetAccess();
  const canApplyForAccess = !!APPLY_FOR_ACCESS_URL && hasAttempted && !hasAccess;

  return (
    <div className="explore-hero">
      <section className="explore-hero-main shadow rounded-xl distinguished">
        <DatasetDescription dataset={dataset} />
      </section>

      <section className="explore-hero-record shadow rounded-xl">
        <DatasetProvenanceSummary dataset={dataset} />
        <Flex gap="medium" className="explore-hero-record-actions">
          <Button
            icon={<SolutionOutlined aria-hidden="true" />}
            block
            className="flex-1"
            onClick={() => navigateToSameScopeUrl(BentoRoute.About, false)}
          >
            {t('About')}
          </Button>
          {/* Mutually exclusive: apply when the user lacks access, otherwise (PCGL) offer the study data.
              No experiment_result count check: counts are censored for anonymous-level (PCGL-only) users. */}
          {canApplyForAccess ? (
            <DatasetApplyForAccessButton type="primary" />
          ) : (
            PCGL_MODE && hasAccess && <DatasetGetStudyDataButton />
          )}
        </Flex>
      </section>
    </div>
  );
};

export default ExploreDatasetHero;
