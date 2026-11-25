import React, { useEffect, useState } from 'react';
import { TRANSFER_LEARNING_MODELS } from '../constants/modelsData';
import { Layers } from 'lucide-react';
import { ModelAvailability } from '../types';

export const ResearchView: React.FC = () => {
  const [modelAvailability, setModelAvailability] = useState<ModelAvailability[] | null>(null);

  useEffect(() => {
    let active = true;
    fetch('http://127.0.0.1:8000/models')
      .then(async (response) => {
        if (!response.ok) throw new Error(`Model status request failed (${response.status}).`);
        return response.json() as Promise<{ models: ModelAvailability[] }>;
      })
      .then((data) => {
        if (active) setModelAvailability(data.models);
      })
      .catch((error: unknown) => {
        console.error('Could not load model availability:', error);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
  <div className="min-h-screen bg-slate-900 text-white py-12 sm:py-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-3xl space-y-3">
        <span className="px-3 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30 text-xs font-bold font-mono">
          BSc Capstone Thesis Benchmarks
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold font-serif text-white">
          Transfer Learning Model Evaluation
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Measured test accuracy after 30 epochs on a shared 27,992-image, 10-class dataset.
        </p>
      </div>

      <div className="bg-slate-800/80 p-6 sm:p-8 rounded-3xl border border-slate-700 space-y-4">
        <h2 className="text-lg font-bold text-white font-serif flex items-center space-x-2">
          <Layers className="w-5 h-5 text-emerald-400" />
          <span>Evaluation Details</span>
        </h2>
        <p className="text-sm text-slate-300">
          ResNet50 best validation checkpoint: epoch 30. Test loss: 0.2399.
        </p>
        <p className="text-sm text-slate-400">
          The measured confusion matrix is available in Chapter 4 of the thesis.
        </p>
      </div>

      <div className="bg-slate-800/80 rounded-3xl border border-slate-700 overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-700">
          <h3 className="text-lg font-bold text-white font-serif">
            Comparative Test Accuracy
          </h3>
          <p className="text-xs text-slate-400 mt-1">Shared evaluation dataset: 27,992 images · 10 classes</p>
        </div>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead className="bg-slate-900 text-slate-300 uppercase font-mono border-b border-slate-700">
              <tr>
                <th className="p-4">Model Architecture</th>
                <th className="p-4">Test Accuracy</th>
                <th className="p-4">Live Model</th>
                <th className="p-4">Evaluation Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60 font-mono">
              {TRANSFER_LEARNING_MODELS.map((model) => (
                <tr key={model.name} className="hover:bg-slate-700/40 transition-colors">
                  <td className="p-4 font-bold text-emerald-400 font-sans">
                    {model.name === 'ResNet50' ? 'ResNet50 — Best — Active' : model.name}
                  </td>
                  <td className="p-4 text-emerald-300 font-bold">{model.accuracy.toFixed(2)}%</td>
                  <td className="p-4 text-slate-300">
                    {!modelAvailability
                      ? 'Checking file status'
                      : modelAvailability.find((entry) => entry.name === model.name)?.available
                      ? model.name === 'ResNet50' ? 'Active' : 'Available'
                      : `File not placed: ${model.modelFile}`}
                  </td>
                  <td className="p-4 text-slate-300">
                    {model.bestValidationEpoch !== undefined
                      ? `Best validation epoch: ${model.bestValidationEpoch}; test loss: ${model.testLoss}`
                      : model.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
  );
};
