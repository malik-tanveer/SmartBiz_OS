import React from 'react';
import { BusinessProfile, Receipt, ReceiptTemplateType } from '../../types';
import { ModernMinimalistTemplate } from './ModernMinimalistTemplate';
import { CorporateExecutiveTemplate } from './CorporateExecutiveTemplate';
import { ThermalPosTemplate } from './ThermalPosTemplate';
import { BoutiqueEleganceTemplate } from './BoutiqueEleganceTemplate';
import { IndustrialBlueprintTemplate } from './IndustrialBlueprintTemplate';

interface ReceiptRendererProps {
  business: BusinessProfile;
  receipt: Receipt;
  overrideTemplate?: ReceiptTemplateType;
  previewMode?: boolean;
}

export const ReceiptRenderer: React.FC<ReceiptRendererProps> = ({
  business,
  receipt,
  overrideTemplate,
  previewMode = false,
}) => {
  const activeTemplate = overrideTemplate || receipt.templateSnapshot || business.brandingSettings.template || 'modern-minimalist';

  switch (activeTemplate) {
    case 'corporate-executive':
      return <CorporateExecutiveTemplate business={business} receipt={receipt} previewMode={previewMode} />;
    case 'thermal-pos':
      return <ThermalPosTemplate business={business} receipt={receipt} previewMode={previewMode} />;
    case 'boutique-elegance':
      return <BoutiqueEleganceTemplate business={business} receipt={receipt} previewMode={previewMode} />;
    case 'industrial-blueprint':
      return <IndustrialBlueprintTemplate business={business} receipt={receipt} previewMode={previewMode} />;
    case 'modern-minimalist':
    default:
      return <ModernMinimalistTemplate business={business} receipt={receipt} previewMode={previewMode} />;
  }
};
