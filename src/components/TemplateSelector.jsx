// src/components/TemplateSelector.jsx
import React from 'react';

const templates = [
    { id: 'modern', name: 'Moderne', description: 'Un design épuré et professionnel.' },
    { id: 'creative', name: 'Créatif', description: 'Un style audacieux pour se démarquer.' },
];

const TemplateSelector = ({ selectedTemplate, onSelectTemplate }) => {
    return (
        <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Choisissez un modèle</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {templates.map((template) => (
                    <div
                        key={template.id}
                        className={`border-2 rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                            selectedTemplate === template.id ? 'border-blue-600 ring-2 ring-blue-300' : 'border-gray-300 hover:border-blue-500'
                        }`}
                        onClick={() => onSelectTemplate(template.id)}
                    >
                        <div className="h-32 bg-gray-200 rounded-md flex items-center justify-center mb-3">
                            <span className="text-gray-500 font-medium">{template.name}</span>
                        </div>
                        <h4 className="font-semibold text-gray-900">{template.name}</h4>
                        <p className="text-sm text-gray-600">{template.description}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TemplateSelector;