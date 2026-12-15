import { useSiteContent } from '../hooks/useSiteContent';

export default function SiteLogo({ alt = 'Fondation Musau', className = '' }) {
  const { content } = useSiteContent('site_settings');
  return <img src={content.logo_url || '/logo.jpeg'} alt={alt} className={className} />;
}
