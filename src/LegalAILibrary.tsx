import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { BottomNav, ActiveTab } from './components/BottomNav';
import { TodayDocketView } from './components/TodayDocketView';
import { CasesListView } from './components/CasesListView';
import { FeesLedgerView } from './components/FeesLedgerView';
import { SmartAlertsView } from './components/SmartAlertsView';
import { CloudSyncView } from './components/CloudSyncView';
import { CaseFormModal } from './components/CaseFormModal';
import { CaseDetailModal } from './components/CaseDetailModal';
import { ClientFeesModal } from './components/ClientFeesModal';
import { QuickPostponeModal } from './components/QuickPostponeModal';
import { MobileInstallModal } from './components/MobileInstallModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { LegalCase } from './types';
import { getStoredCases, saveCases } from './utils/storage';
import { generateSmartAlertsForCases } from './utils/notificationEngine';
import { showSystemNotification } from './utils/audioAlerts';
import LegalAILibrary from './LegalAILibrary';

export default function App() {
  const [cases, setCases] = useState<LegalCase[]>(() => getStoredCases());
  const [activeTab, setActiveTab] = useState<ActiveTab>('docket');
  const [isLegalLibraryOpen, setIsLegalLibraryOpen] = useState<boolean>(false);

  // Modals
  const [isCaseFormOpen, setIsCaseFormOpen] = useState<boolean>(false);
  const [caseToEdit, setCaseToEdit] = useState<LegalCase | null>(null);
  const [presetClientForNewCase, setPresetClientForNewCase] = useState<{
    clientName: string;
    clientPhone?: string;
    clientAddress?: string;
  } | null>(null);
  const [isMobileInstallOpen, setIsMobileInstallOpen] = useState<boolean>(false);

  const SHARED_APP_URL = 'https://run.app';
  const appUrl =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin
      : SHARED_APP_URL;

  const [selectedCaseDetail, setSelectedCaseDetail] = useState<LegalCase | null>(null);
  const [detailInitialTab, setDetailInitialTab] = useState<'sessions' | 'judgment' | 'documents' | 'details'>('sessions');
  const [selectedCaseFees, setSelectedCaseFees] = useState<LegalCase | null>(null);
  const [selectedCasePostpone, setSelectedCasePostpone] = useState<LegalCase | null>(null);

  const handleOpenCaseDetail = (c: LegalCase, tab: 'sessions' | 'judgment' | 'documents' | 'details' = 'sessions') => {
    setSelectedCaseDetail(c);
    setDetailInitialTab(tab);
  };

  const handleAddCaseForClient = (client: { clientName: string; clientPhone?: string; clientAddress?: string }) => {
    setCaseToEdit(null);
    setPresetClientForNewCase(client);
    setIsCaseFormOpen(true);
  };

  const handleUpdateAllCases = (newCases: LegalCase[]) => {
    setCases(newCases);
    saveCases(newCases);
  };

  const handleSaveCase = (updatedCase: LegalCase) => {
    const exists = cases.some((c) => c.id === updatedCase.id);
    let newCasesList: LegalCase[];
    if (exists) {
      newCasesList = cases.map((c) => (c.id === updatedCase.id ? updatedCase : c));
    } else {
      newCasesList = [updatedCase, ...cases];
    }
    handleUpdateAllCases(newCasesList);

    if (selectedCaseDetail?.id === updatedCase.id) {
      setSelectedCaseDetail(updatedCase);
    }
    if (selectedCaseFees?.id === updatedCase.id) {
      setSelectedCaseFees(updatedCase);
    }
  };

  const handleDeleteCase = (caseId: string) => {
    const updated = cases.filter((c) => c.id !== caseId);
    handleUpdateAllCases(updated);
    if (selectedCaseDetail?.id === caseId) setSelectedCaseDetail(null);
    if (selectedCaseFees?.id === caseId) setSelectedCaseFees(null);
  };

  const smartAlerts = useMemo(() => generateSmartAlertsForCases(cases), [cases]);
  const activeAlertsCount = smartAlerts.filter((a) => a.isTriggered).length;

  useEffect(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todayCases = cases.filter((c) => c.nextSessionDate === todayStr && c.status !== 'decided');
    if (todayCases.length > 0) {
      showSystemNotification(
        `المفكرة القضائية: لديك ${todayCases.length} جلسات اليوم`,
        `أول جلسة للموكل ${todayCases[0].clientName} أمام ${todayCases[0].courtName}`
      );
    }
  }, []);

  if (isLegalLibraryOpen) {
    return <LegalAILibrary onBack={() => setIsLegalLibraryOpen(false)} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      <OfflineIndicator />

      <Header
        onOpenNewCase={() => {
          setCaseToEdit(null);
          setIsCaseFormOpen(true);
        }}
        onOpenAlerts={() => setActiveTab('alerts')}
        onOpenSync={() => setActiveTab('backup')}
        onOpenMobileInstall={() => setIsMobileInstallOpen(true)}
        unreadAlertsCount={activeAlertsCount}
      />

      {/* شريط الوصول السريع للمساعد الذكي ومكتبة القوانين والعقود والصحف */}
      <div dir="rtl" className="max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3">
        <button
          onClick={() => setIsLegalLibraryOpen(true)}
          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-l from-amber-500/20 via-slate-900 to-amber-500/10 hover:from-amber-500/30 border border-amber-500/40 flex items-center justify-between transition shadow-md"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-xl">⚖️</span>
            <div className="text-right">
              <div className="text-sm font-bold text-amber-400">المساعد القانوني الذكي ومكتبة الصيغ</div>
              <div className="text-[11px] text-slate-400">صياغة العقود والصحف بالذكاء الاصطناعي • حفظ أكواد القوانين والنماذج</div>
            </div>
          </div>
          <span className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs">
            فتح المكتبة ←
          </span>
        </button>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {activeTab === 'docket' && (
          <TodayDocketView
            cases={cases}
            onOpenCaseDetail={handleOpenCaseDetail}
            onOpenFeesModal={(c) => setSelectedCaseFees(c)}
            onAddNewCase={() => {
              setCaseToEdit(null);
              setIsCaseFormOpen(true);
            }}
            onQuickPostpone={(c) => setSelectedCasePostpone(c)}
          />
        )}

        {activeTab === 'cases' && (
          <CasesListView
            cases={cases}
            onOpenCaseDetail={handleOpenCaseDetail}
            onOpenFeesModal={(c) => setSelectedCaseFees(c)}
            onEditCase={(c) => {
              setCaseToEdit(c);
              setPresetClientForNewCase(null);
              setIsCaseFormOpen(true);
            }}
            onDeleteCase={handleDeleteCase}
            onAddNewCase={() => {
              setCaseToEdit(null);
              setPresetClientForNewCase(null);
              setIsCaseFormOpen(true);
            }}
            onAddCaseForClient={handleAddCaseForClient}
          />
        )}

        {activeTab === 'fees' && (
          <FeesLedgerView
            cases={cases}
            onOpenFeesModal={(c) => setSelectedCaseFees(c)}
            onOpenCaseDetail={handleOpenCaseDetail}
          />
        )}

        {activeTab === 'alerts' && (
          <SmartAlertsView
            cases={cases}
            onOpenCaseDetail={handleOpenCaseDetail}
          />
        )}

        {activeTab === 'backup' && (
          <CloudSyncView
            cases={cases}
            onRefreshCases={handleUpdateAllCases}
            onOpenMobileInstall={() => setIsMobileInstallOpen(true)}
            appUrl={appUrl}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onChangeTab={(tab) => setActiveTab(tab)}
        unreadAlertsCount={activeAlertsCount}
      />

      <CaseFormModal
        isOpen={isCaseFormOpen}
        onClose={() => {
          setIsCaseFormOpen(false);
          setCaseToEdit(null);
          setPresetClientForNewCase(null);
        }}
        onSaveCase={handleSaveCase}
        caseToEdit={caseToEdit}
        existingCases={cases}
        presetClient={presetClientForNewCase}
      />

      {selectedCaseDetail && (
        <CaseDetailModal
          isOpen={Boolean(selectedCaseDetail)}
          legalCase={selectedCaseDetail}
          onClose={() => setSelectedCaseDetail(null)}
          onUpdateCase={handleSaveCase}
          onOpenFees={(c) => setSelectedCaseFees(c)}
          onEditCase={(c) => {
            setCaseToEdit(c);
            setIsCaseFormOpen(true);
          }}
          allCases={cases}
          onSelectCase={(c) => setSelectedCaseDetail(c)}
          initialTab={detailInitialTab}
        />
      )}

      {selectedCaseFees && (
        <ClientFeesModal
          isOpen={Boolean(selectedCaseFees)}
          legalCase={selectedCaseFees}
          onClose={() => setSelectedCaseFees(null)}
          onUpdateCase={handleSaveCase}
        />
      )}

      {selectedCasePostpone && (
        <QuickPostponeModal
          isOpen={Boolean(selectedCasePostpone)}
          legalCase={selectedCasePostpone}
          onClose={() => setSelectedCasePostpone(null)}
          onSaveCase={handleSaveCase}
        />
      )}

      <MobileInstallModal
        isOpen={isMobileInstallOpen}
        onClose={() => setIsMobileInstallOpen(false)}
        appUrl={appUrl}
      />
    </div>
  );
}
