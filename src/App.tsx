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
import { LegalLibraryView } from './components/LegalLibraryView';
import { LegalAIView } from './components/LegalAIView';
import { LegalCase, LegalLibraryItem } from './types';
import { getStoredCases, saveCases } from './utils/storage';
import { getStoredLibraryItems, saveLibraryItems } from './utils/libraryStorage';
import { generateSmartAlertsForCases } from './utils/notificationEngine';
import { showSystemNotification } from './utils/audioAlerts';

export default function App() {
  const [cases, setCases] = useState<LegalCase[]>(() => getStoredCases());
  const [libraryItems, setLibraryItems] = useState<LegalLibraryItem[]>(() => getStoredLibraryItems());
  const [aiInitialLibraryItem, setAiInitialLibraryItem] = useState<LegalLibraryItem | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('docket');

  // Modals
  const [isCaseFormOpen, setIsCaseFormOpen] = useState<boolean>(false);
  const [caseToEdit, setCaseToEdit] = useState<LegalCase | null>(null);
  const [presetClientForNewCase, setPresetClientForNewCase] = useState<{
    clientName: string;
    clientPhone?: string;
    clientAddress?: string;
  } | null>(null);
  const [isMobileInstallOpen, setIsMobileInstallOpen] = useState<boolean>(false);

  // Use the active live origin by default so links/QR never point to an unpublished 404 URL
  const SHARED_APP_URL = 'https://ais-pre-5zgum6ynbrjyrahzx6eqrn-873108807426.europe-west2.run.app';
  const appUrl =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin
      : SHARED_APP_URL;

  const [selectedCaseDetail, setSelectedCaseDetail] = useState<LegalCase | null>(null);
  const [detailInitialTab, setDetailInitialTab] = useState<'sessions' | 'judgment' | 'documents' | 'details'>('sessions');
  const [selectedCaseFees, setSelectedCaseFees] = useState<LegalCase | null>(null);
  const [selectedCasePostpone, setSelectedCasePostpone] = useState<LegalCase | null>(null);

  const handleOpenCaseDetail = (
    c: LegalCase,
    tab: 'sessions' | 'judgment' | 'documents' | 'details' = 'sessions'
  ) => {
    setSelectedCaseDetail(c);
    setDetailInitialTab(tab);
  };

  const handleAddCaseForClient = (client: {
    clientName: string;
    clientPhone?: string;
    clientAddress?: string;
  }) => {
    setCaseToEdit(null);
    setPresetClientForNewCase(client);
    setIsCaseFormOpen(true);
  };

  // Synchronize storage whenever cases change
  const handleUpdateAllCases = (newCases: LegalCase[]) => {
    setCases(newCases);
    saveCases(newCases);
  };

  // Synchronize Legal Library storage
  const handleUpdateLibraryItems = (newItems: LegalLibraryItem[]) => {
    setLibraryItems(newItems);
    saveLibraryItems(newItems);
  };

  const handleSaveSingleLibraryItem = (item: LegalLibraryItem) => {
    const exists = libraryItems.some((i) => i.id === item.id);
    const updated = exists
      ? libraryItems.map((i) => (i.id === item.id ? item : i))
      : [item, ...libraryItems];
    handleUpdateLibraryItems(updated);
  };

  const handleSendLibraryItemToAI = (item: LegalLibraryItem) => {
    setAiInitialLibraryItem(item);
    setActiveTab('ai');
  };

  // Add or update single case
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

  // Delete case
  const handleDeleteCase = (caseId: string) => {
    const updated = cases.filter((c) => c.id !== caseId);
    handleUpdateAllCases(updated);
    if (selectedCaseDetail?.id === caseId) setSelectedCaseDetail(null);
    if (selectedCaseFees?.id === caseId) setSelectedCaseFees(null);
  };

  // Generate smart alerts
  const smartAlerts = useMemo(() => generateSmartAlertsForCases(cases), [cases]);
  const activeAlertsCount = smartAlerts.filter((a) => a.isTriggered).length;

  // Check background system notifications once on mount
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Top Header */}
      <Header
        onOpenNewCase={() => {
          setCaseToEdit(null);
          setIsCaseFormOpen(true);
        }}
        onOpenAlerts={() => setActiveTab('alerts')}
        onOpenSync={() => setActiveTab('backup')}
        onOpenMobileInstall={() => setIsMobileInstallOpen(true)}
        onOpenLibrary={() => setActiveTab('library')}
        onOpenAI={() => setActiveTab('ai')}
        unreadAlertsCount={activeAlertsCount}
      />

      {/* Main Content Area */}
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

        {activeTab === 'library' && (
          <LegalLibraryView
            items={libraryItems}
            onUpdateItems={handleUpdateLibraryItems}
            cases={cases}
            onSendToAI={handleSendLibraryItemToAI}
          />
        )}

        {activeTab === 'ai' && (
          <LegalAIView
            cases={cases}
            libraryItems={libraryItems}
            onSaveToLibrary={handleSaveSingleLibraryItem}
            initialLibraryItem={aiInitialLibraryItem}
            onClearInitialLibraryItem={() => setAiInitialLibraryItem(null)}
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

      {/* Mobile-first bottom navigation bar */}
      <BottomNav
        activeTab={activeTab}
        onChangeTab={(tab) => setActiveTab(tab)}
        unreadAlertsCount={activeAlertsCount}
      />

      {/* MODALS */}
      {/* 1. Case Form Modal (Add / Edit) with multi-lawsuit client support */}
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

      {/* 2. Case Details & Timeline Modal */}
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
          onSelectCase={handleOpenCaseDetail}
          onAddCaseForClient={handleAddCaseForClient}
          initialTab={detailInitialTab}
        />
      )}

      {/* 3. Client Fees Modal */}
      {selectedCaseFees && (
        <ClientFeesModal
          isOpen={Boolean(selectedCaseFees)}
          legalCase={selectedCaseFees}
          onClose={() => setSelectedCaseFees(null)}
          onUpdateCase={handleSaveCase}
        />
      )}

      {/* 4. Quick Session Postpone & Decision Modal */}
      {selectedCasePostpone && (
        <QuickPostponeModal
          isOpen={Boolean(selectedCasePostpone)}
          legalCase={selectedCasePostpone}
          onClose={() => setSelectedCasePostpone(null)}
          onSave={handleSaveCase}
        />
      )}

      {/* 5. Windows EXE, Android APK & QR Code Modal */}
      <MobileInstallModal
        isOpen={isMobileInstallOpen}
        onClose={() => setIsMobileInstallOpen(false)}
        appUrl={appUrl}
        sharedAppUrl={SHARED_APP_URL}
      />

      {/* Offline Status Toast */}
      <OfflineIndicator />
    </div>
  );
}
