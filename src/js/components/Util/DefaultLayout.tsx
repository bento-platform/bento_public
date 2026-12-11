import { Suspense, useLayoutEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import { Alert, FloatButton, Grid, Layout } from 'antd';
import { ErrorBoundary, getErrorMessage } from 'react-error-boundary';
import Loader from '@/components/Loader';
import SiteHeader from '@/components/Header/SiteHeader';
import SiteSider from '@/components/SiteSider';
import SiteFooter from '@/components/SiteFooter';
import PcglFooter from '@/components/Pcgl/PcglFooter';
import ScopeHeader from '@/components/Scope/ScopeHeader';
import { useSelectedScope, useScopeHasData } from '@/features/metadata/hooks';
import { useIsInCatalogueMode, useSiteMenuItems } from '@/hooks/navigation';
import { useTitleBreadcrumbItems } from '@/hooks/useTitleBreadcrumbItems';
import { PCGL_MODE } from '@/config';
import { BentoRoute } from '@/types/routes';
import { getCurrentPage } from '@/utils/router';

const { Content } = Layout;
const { useBreakpoint } = Grid;

const DefaultLayout = () => {
  const location = useLocation();
  const page = getCurrentPage(location);

  const contentLayoutRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    contentLayoutRef.current?.scrollTo(0, 0);
  }, [location.pathname]);

  const catalogueMode = useIsInCatalogueMode();
  const { scopeSet, scope } = useSelectedScope();
  const scopeHasData = useScopeHasData();

  const { scopeHeaderMenuItems } = useSiteMenuItems();
  const [collapsed, setCollapsed] = useState(true);

  const breakpoints = useBreakpoint();

  const isCatalogue = scopeSet && !scope.project && catalogueMode && page === 'explore';
  const sidebarOverlay = !breakpoints.lg;
  const sidebarOverlayShown = sidebarOverlay && !collapsed;
  const sidebarHidden = page !== 'explore' || isCatalogue || (!isCatalogue && !scopeHasData);

  const showSidebarToggle = sidebarOverlay && page === 'explore';

  const breadcrumbItems = useTitleBreadcrumbItems(scopeHeaderMenuItems);
  const scopeHeaderHidden = isCatalogue || (!isCatalogue && !breadcrumbItems.length && !showSidebarToggle);
  const shouldShowH1 = breadcrumbItems.length > 0 && !isCatalogue && !scopeHeaderHidden;
  return (
    <Layout
      id="default-layout"
      className={clsx('sidebar-hidden', `page-${isCatalogue ? 'catalogue' : page}`, {
        'scope-header-hidden': scopeHeaderHidden,
      })}
    >
      <SiteHeader />
      <Layout id="content-layout" ref={contentLayoutRef}>
        {!isCatalogue && !scopeHeaderHidden && (
          <ScopeHeader
            showSidebarToggle={showSidebarToggle}
            sidebarOverlayShown={sidebarOverlayShown}
            onToggleSidebar={() => setCollapsed((c) => !c)}
            breadcrumbItems={breadcrumbItems}
            menuItems={scopeHeaderMenuItems}
          />
        )}
        <Layout>
          {/* Since we should not wrap the Breadcrumb in a header tag, we will instead use its text as a visually hidden H1. */}
          {shouldShowH1 && <h1 className="visually-hidden">{breadcrumbItems[breadcrumbItems.length - 1].title}</h1>}
          {/* Make sure the hasSider class is precisely synced with our own logic to prevent momentary visual glitch */}
          <Layout hasSider={!sidebarHidden} className="content-layout-wrapper">
            {!sidebarHidden && (
              <SiteSider overlay={sidebarOverlay} open={sidebarOverlayShown} onClose={() => setCollapsed(true)} />
            )}
            <Content
              id="main-content"
              style={{ minHeight: 'calc(100vh - 210px - var(--scoped-title-height) - var(--header-height))' }}
            >
              <ErrorBoundary
                fallbackRender={({ error }) => <Alert type="error" description={getErrorMessage(error)} />}
              >
                <Suspense fallback={<Loader />}>
                  <Outlet />
                </Suspense>
              </ErrorBoundary>
            </Content>
          </Layout>
          {PCGL_MODE ? <PcglFooter /> : <SiteFooter />}
          {/* Explore has its own way of rendering a back-to-top button, so we only render this if we're not on the explore page: */}
          {page !== BentoRoute.Explore ? (
            <FloatButton.BackTop className="float-btn-pos" target={() => contentLayoutRef.current!} />
          ) : null}
        </Layout>
      </Layout>
    </Layout>
  );
};

export default DefaultLayout;
