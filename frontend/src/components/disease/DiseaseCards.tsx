import React, { useState } from 'react';
import { RICE_DISEASES } from '../../constants/diseasesData';
import { RiceDisease, Language } from '../../types';
import { ArrowUpRight, Sparkles, X, Check, ShieldAlert } from 'lucide-react';

interface DiseaseCardsProps {
  onSelectDisease: (disease: RiceDisease) => void;
  language: Language;
}

export const DiseaseCards: React.FC<DiseaseCardsProps> = ({ onSelectDisease, language }) => {
  const [selectedDisease, setSelectedDisease] = useState<RiceDisease | null>(null);

  return (
    <section className="py-16 sm:py-24 bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-emerald-700 tracking-wider uppercase px-3 py-1 bg-emerald-100 rounded-full border border-emerald-200">
            Disease Knowledgebase
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3 font-serif">
            Supported Disease Classes
          </h2>
          <p className="text-slate-600 text-base mt-4">
            Trained and benchmarked on thousands of field samples across primary Asian paddy diseases.
          </p>
        </div>

        {/* Disease Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {RICE_DISEASES.map((disease) => (
            <div
              key={disease.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                {/* Image Cover */}
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  {disease.sampleImages[0] ? (
                    <img
                      src={disease.sampleImages[0].url}
                      alt={disease.nameEn}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                      Image not provided
                    </div>
                  )}
                  <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md text-white text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-700">
                    {disease.code}
                  </div>
                  <div className={`absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-lg ${
                    disease.severity === 'High'
                      ? 'bg-red-500 text-white'
                      : disease.severity === 'Medium'
                      ? 'bg-amber-500 text-white'
                      : 'bg-emerald-600 text-white'
                  }`}>
                    {disease.severity} Severity
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-sm">
                    {disease.category === 'Pest' ? 'Pest' : `${disease.category} Pathogen`}
                  </span>
                  
                  <h3 className="text-xl font-bold text-slate-900 mt-2 font-serif">
                    {language === 'bn' ? disease.nameBn : disease.nameEn}
                  </h3>
                  
                  <p className="text-xs italic text-slate-500 mt-0.5">
                    {disease.scientificName}
                  </p>

                  <p className="text-slate-600 text-xs mt-3 line-clamp-3 leading-relaxed">
                    {language === 'bn' ? disease.descriptionBn : disease.descriptionEn}
                  </p>
                  {disease.treatmentDraftPending && (
                    <p className="mt-2 text-[10px] font-semibold text-amber-700">
                      Treatment advice — draft, pending verification
                    </p>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="p-6 pt-0 flex items-center justify-between gap-2 border-t border-slate-100 mt-4">
                <button
                  onClick={() => setSelectedDisease(disease)}
                  className="text-xs font-semibold text-slate-700 hover:text-emerald-700 transition-colors flex items-center space-x-1"
                >
                  <span>View Details</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>

                <button
                  disabled={!disease.sampleImages[0]}
                  onClick={() => onSelectDisease(disease)}
                  className={`px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs shadow-xs transition-all flex items-center space-x-1 ${disease.sampleImages[0] ? '' : 'opacity-60 cursor-not-allowed'}`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{disease.sampleImages[0] ? 'Test Sample' : 'No sample image'}</span>
                </button>
              </div>

            </div>
          ))}

        </div>

        {/* Modal Drawer for Disease Details */}
        {selectedDisease && (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
              
              <button
                onClick={() => setSelectedDisease(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center space-x-3 mb-2">
                <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-emerald-100 text-emerald-800">
                  {selectedDisease.code}
                </span>
                <span className="text-xs font-semibold text-slate-500 uppercase">
                  {selectedDisease.category === 'Pest' ? 'Pest' : `${selectedDisease.category} Category`}
                </span>
              </div>

              <h2 className="text-2xl font-bold text-slate-900 font-serif">
                {selectedDisease.nameEn}
              </h2>
              <p className="text-sm italic text-slate-500 mb-4">
                {selectedDisease.scientificName}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                    Key Symptoms
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {selectedDisease.symptomsEn.map((s, i) => (
                      <li key={i} className="flex items-start space-x-2">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                    Favorable Weather Conditions
                  </h4>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                    <div><strong>Temperature:</strong> {selectedDisease.favorableConditions.temperature || 'Not provided'}</div>
                    <div><strong>Humidity:</strong> {selectedDisease.favorableConditions.humidity || 'Not provided'}</div>
                    <div><strong>Rainfall:</strong> {selectedDisease.favorableConditions.rainfall || 'Not provided'}</div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 border-t border-slate-200 pt-4">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-1.5">
                  <ShieldAlert className="w-4 h-4 text-emerald-600" />
                  <span>Chemical Treatment</span>
                </h4>
                {selectedDisease.treatmentDraftPending && (
                  <p className="text-[10px] font-semibold text-amber-700">
                    Treatment advice — draft, pending verification
                  </p>
                )}
                {selectedDisease.treatmentDraftPending && selectedDisease.nameEn === 'Leaf Smut' && (
                  <p className="text-xs text-slate-600">No chemical spray is recommended.</p>
                )}
                {selectedDisease.treatmentDraftPending &&
                  selectedDisease.treatment.chemical.length === 0 &&
                  selectedDisease.nameEn !== 'Leaf Smut' && (
                    <p className="text-xs text-slate-600">Chemical treatment details are pending thesis Table 5.5 source text.</p>
                  )}
                {selectedDisease.treatment.chemical.map((chem, idx) => (
                  <div key={idx} className="bg-emerald-50/60 p-3 rounded-xl border border-emerald-100 text-xs space-y-1">
                    <div className="font-bold text-emerald-900">{chem.name}</div>
                    <div><strong>Dosage:</strong> {chem.dosage}</div>
                    <div className="text-slate-600">{chem.timing}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-4 border-t border-slate-200 pt-4">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-1.5">
                  <ShieldAlert className="w-4 h-4 text-emerald-600" />
                  <span>Organic / Cultural Control</span>
                </h4>
                {selectedDisease.treatment.organic.map((item, idx) => (
                  <div key={idx} className="bg-emerald-50/60 p-3 rounded-xl border border-emerald-100 text-xs space-y-1">
                    <div className="font-bold text-emerald-900">{item.name}</div>
                    <div>{item.recipe}</div>
                    {item.frequency && <div className="text-slate-600">{item.frequency}</div>}
                  </div>
                ))}
                {selectedDisease.treatment.sources && (
                  <p className="text-[10px] leading-relaxed text-slate-500">
                    {selectedDisease.treatment.sources}
                  </p>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => {
                    const d = selectedDisease;
                    setSelectedDisease(null);
                    onSelectDisease(d);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 transition-colors shadow-md"
                >
                  Run Diagnostics on this Disease
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </section>
  );
};
