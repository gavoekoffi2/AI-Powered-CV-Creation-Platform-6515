import React from 'react';
import ModernTemplate from './ModernTemplate';
import ClassicTemplate from './ClassicTemplate';
import CreativeTemplate from './CreativeTemplate';
import { normalizeCV } from '../../utils/cv';

const TEMPLATE_COMPONENTS = {
  modern: ModernTemplate,
  classic: ClassicTemplate,
  creative: CreativeTemplate,
};

/**
 * Point d'entrée unique pour rendre un CV.
 * Le `switch` sur le modèle était dupliqué dans chaque page qui affichait un CV.
 */
const CVDocument = ({ data }) => {
  const cv = normalizeCV(data);
  const Template = TEMPLATE_COMPONENTS[cv.template] || ModernTemplate;
  return <Template data={cv} />;
};

export default CVDocument;
