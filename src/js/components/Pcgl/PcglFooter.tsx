import Image from 'next/image';
import { useTranslationFn } from '@/hooks';
import { ADMIN_URL, SHOW_ADMIN_LINK } from '@/config';
import { FooterContainer, LinkItem } from '@pcgl-components/ui/footer';
import BentoLogo from './assets/bento.svg';

// TODO: missing data will be appended as it arrives.
const footerItems = [
  {
    title: 'about',
    items: [
      { label: 'pcglWebsite', href: 'pcglWebsite' },
      { label: 'publicationPolicy', href: 'publicationPolicy' },
      { label: 'helpGuides', href: 'helpGuides' },
    ],
  },
  {
    title: 'connect',
    items: [
      { label: 'contact', href: 'contact' },
      { label: 'subscribe', href: 'subscribe' },
      { label: 'linkedin', href: 'linkedin' },
    ],
  },
];

export const Footer = () => {
  const t = useTranslationFn();
  return (
    <FooterContainer
      id="site-footer"
      className="pcgl-layout-wrap"
      translator={t}
      PortalBand={<BentoBand />}
      footerItems={footerItems}
    />
  );
};

const BentoBand = () => {
  const t = useTranslationFn();

  return (
    <div className="bento-footer">
      <div className="about">
        <p>{t('footer.bento.powered_by')} </p>
        <LinkItem href="https://bento-platform.github.io">
          <Image src={BentoLogo} width={288} height={68} className="bento-logo" alt={t('footer.bento.bento')} />
        </LinkItem>
      </div>
      <ul className="links">
        {/* <li>
          <LinkItem href="/public/terms.html">{t('footer.bento.terms_of_use')}</LinkItem>
        </li> */}
        {SHOW_ADMIN_LINK && (
          <li>
            <LinkItem href={ADMIN_URL} aria-label={t('footer.admin_link_tooltip')}>
              {t('footer.bento.admin_link')}
            </LinkItem>
          </li>
        )}
        <li>
          ©{' '}
          <LinkItem href="https://computationalgenomics.ca" aria-label={t('footer.c3g')}>
            C3G
          </LinkItem>
          , {new Date().getFullYear()}
        </li>
      </ul>
    </div>
  );
};

export default Footer;
