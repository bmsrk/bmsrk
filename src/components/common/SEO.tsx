import React from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  ogImage?: string;
  ogUrl?: string;
  ogType?: string;
  twitterCard?: string;
}

const SEO: React.FC<SEOProps> = ({
  title = "Bruno Maciel Servulo | Dynamics 365 CE Specialist Developer",
  description = "Dynamics 365 CE developer and solution architect with 15+ years of hands-on delivery: Dataverse plugins, Power Platform, Azure integrations, CI/CD and troubleshooting.",
  canonical = "https://bmsrk.github.io/bmsrk/",
  ogImage = "https://github.com/bmsrk.png",
  ogUrl = "https://bmsrk.github.io/bmsrk/",
  ogType = "profile",
  twitterCard = "summary_large_image"
}) => {
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      
      {/* Open Graph */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:url" content={ogUrl} />
      <meta property="og:type" content={ogType} />
      
      {/* Twitter Card */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
    </Helmet>
  );
};

export default SEO;
