import React from 'react';
import { useBusiness } from '../context/BusinessContext';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  CheckCircle2, 
  Circle, 
  X, 
  ArrowRight, 
  AlertTriangle, 
  Building2, 
  Package, 
  Users, 
  Receipt as ReceiptIcon, 
  Palette,
  TrendingUp
} from 'lucide-react';

interface SmartSuggestionsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SmartSuggestionsDrawer: React.FC<SmartSuggestionsDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const navigate = useNavigate();
  const { 
    activeBusiness, 
    products, 
    customers, 
    receipts, 
    suggestions,
    dismissSuggestion,
    completedChecklistCount,
    totalChecklistCount
  } = useBusiness();

  if (!isOpen) return null;

  const checklistItems = [
    {
      id: 'check-logo',
      title: 'Upload Official Business Logo',
      desc: 'Showcase your company logo prominently on printed and digital receipts.',
      isDone: Boolean(activeBusiness.logoUrl && activeBusiness.logoUrl.trim() !== ''),
      actionRoute: '/app/settings',
      actionText: 'Upload Logo'
    },
    {
      id: 'check-details',
      title: 'Complete Business Contact & Address',
      desc: 'Provide your phone number, store address, and tax registration ID.',
      isDone: Boolean(activeBusiness.phone && activeBusiness.address),
      actionRoute: '/app/settings',
      actionText: 'Complete Profile'
    },
    {
      id: 'check-products',
      title: 'Populate Catalog (At least 3 items)',
      desc: `Add your services or physical goods. Currently: ${products.length}/3.`,
      isDone: products.length >= 3,
      actionRoute: '/app/products',
      actionText: 'Add Products'
    },
    {
      id: 'check-customer',
      title: 'Register Your First Customer',
      desc: 'Keep clients in your CRM to track repeat purchases and debts.',
      isDone: customers.length >= 1,
      actionRoute: '/app/customers',
      actionText: 'Add Customer'
    },
    {
      id: 'check-tax',
      title: 'Configure Currency & Tax Settings',
      desc: `Currently using ${activeBusiness.currency} (${activeBusiness.currencySymbol}) with ${activeBusiness.defaultTaxRate}% tax.`,
      isDone: Boolean(activeBusiness.taxNumber || activeBusiness.defaultTaxRate > 0),
      actionRoute: '/app/settings',
      actionText: 'Configure Tax'
    },
    {
      id: 'check-receipt',
      title: 'Issue Your First Smart Receipt',
      desc: 'Experience automatic calculations, PDF generation, and thermal printing.',
      isDone: receipts.length >= 1,
      actionRoute: '/app/receipts/new',
      actionText: 'Create Receipt'
    }
  ];

  const percentComplete = Math.round((completedChecklistCount / totalChecklistCount) * 100);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over Panel */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 text-left animate-in slide-in-from-right duration-200">
        
        {/* Drawer Header */}
        <div className="bg-brand-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-brand-200" />
            <h2 className="text-lg font-bold">Intelligent Onboarding</h2>
          </div>
          <p className="text-xs text-brand-200 leading-relaxed">
            Personalized setup guide and operational intelligence for {activeBusiness.name}
          </p>

          {/* Progress Bar */}
          <div className="mt-4 pt-4 border-t border-white/15 space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span>Setup Progress</span>
              <span className="text-brand-200 font-bold">{percentComplete}% Complete</span>
            </div>
            <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-brand-200 h-full rounded-full transition-all duration-500"
                style={{ width: `${percentComplete}%` }}
              />
            </div>
          </div>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* Checklist */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              Essential Setup Checklist ({completedChecklistCount}/{totalChecklistCount})
            </span>

            <div className="space-y-2.5">
              {checklistItems.map((item) => (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    item.isDone 
                      ? 'bg-slate-50 border-slate-200/80 opacity-80' 
                      : 'bg-white border-brand-200 shadow-xs hover:border-brand-400'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {item.isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                    )}

                    <div className="flex-1 min-w-0">
                      <h4 className={`text-xs font-bold ${item.isDone ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                        {item.desc}
                      </p>

                      {!item.isDone && (
                        <button
                          onClick={() => {
                            navigate(item.actionRoute);
                            onClose();
                          }}
                          className="mt-2 text-xs font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1"
                        >
                          <span>{item.actionText}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contextual Smart Tips */}
          <div className="space-y-3 pt-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              Contextual Intelligence Alerts
            </span>

            {suggestions.filter(s => !s.isDismissed).length > 0 ? (
              <div className="space-y-2.5">
                {suggestions.filter(s => !s.isDismissed).map((sug) => (
                  <div 
                    key={sug.id} 
                    className="p-3 bg-brand-50/60 rounded-xl border border-brand-200 text-xs space-y-1.5"
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-brand-900">{sug.title}</span>
                      <button 
                        onClick={() => dismissSuggestion(sug.id)}
                        className="text-slate-400 hover:text-slate-600 p-0.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {sug.description}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-slate-50 rounded-xl text-center text-xs text-slate-400 italic">
                No outstanding alerts. Your business operations are running in prime condition!
              </div>
            )}
          </div>

        </div>

        {/* Drawer Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
          >
            Close Guide
          </button>
        </div>

      </div>
    </div>
  );
};
