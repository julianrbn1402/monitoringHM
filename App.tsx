import React, { useState, useCallback, useEffect } from 'react';
import { ReportEntry } from './types';
import LaporanForm from './components/LaporanForm';
import ReportTable from './components/ReportTable';
import { MonitoringHmIcon, RocketIcon } from './components/icons';

type Tab = 'laporan' | 'report';

const STORAGE_KEY = 'monitoring-dewa-pro-reports';

// Helper to convert '17 Juli 2024' to '2024-07-17'
const migrateDateToISO = (dateString: string): string => {
  if (!dateString || !dateString.includes(' ')) {
    return dateString; // Already in YYYY-MM-DD or invalid format
  }

  const monthMap: { [key: string]: string } = {
    'Januari': '01', 'Februari': '02', 'Maret': '03', 'April': '04', 'Mei': '05', 'Juni': '06',
    'Juli': '07', 'Agustus': '08', 'September': '09', 'Oktober': '10', 'November': '11', 'Desember': '12'
  };
  
  const parts = dateString.split(' ');
  if (parts.length !== 3) return new Date().toISOString().split('T')[0]; // Fallback

  const day = parts[0].padStart(2, '0');
  const month = monthMap[parts[1]];
  const year = parts[2];

  if (day && month && year) {
    return `${year}-${month}-${day}`;
  }

  return new Date().toISOString().split('T')[0]; // Fallback on parsing failure
};


const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('laporan');
  
  const [reports, setReports] = useState<ReportEntry[]>(() => {
    try {
      const savedReports = localStorage.getItem(STORAGE_KEY);
      if (savedReports) {
        let parsedReports: ReportEntry[] = JSON.parse(savedReports);
        // Migrate date format if necessary
        const migratedReports = parsedReports.map(report => ({
          ...report,
          tanggal: migrateDateToISO(report.tanggal)
        }));
        
        // Resave to storage after migration
        if (JSON.stringify(parsedReports) !== JSON.stringify(migratedReports)) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(migratedReports));
        }

        return migratedReports.sort((a, b) => new Date(b.id).getTime() - new Date(a.id).getTime());
      }
      return [];
    } catch (error) {
      console.error("Gagal memuat laporan dari local storage", error);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    } catch (error) {
      console.error("Gagal menyimpan laporan ke local storage", error);
    }
  }, [reports]);

  const addReport = useCallback((newReport: ReportEntry) => {
    setReports(prevReports => [...prevReports, newReport].sort((a, b) => new Date(b.id).getTime() - new Date(a.id).getTime()));
    setActiveTab('report');
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'laporan':
        return <LaporanForm onAddReport={addReport} allReports={reports} />;
      case 'report':
        return <ReportTable reports={reports} />;
      default:
        return null;
    }
  };

  const TabButton: React.FC<{tabName: Tab; label: string}> = ({ tabName, label }) => {
    const isActive = activeTab === tabName;
    return (
      <button
        onClick={() => setActiveTab(tabName)}
        className={`flex-1 sm:flex-none py-4 px-6 text-center text-lg transition-all duration-300 ${
          isActive
            ? 'border-b-4 border-purple-500 text-purple-400 font-bold'
            : 'text-gray-400 hover:text-purple-400 hover:bg-slate-800'
        }`}
      >
        {label}
      </button>
    );
  };
  
  return (
    <div className="min-h-screen bg-slate-900 text-gray-200 font-sans flex flex-col">
      <div className="flex-grow">
        <header className="bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 shadow-lg relative overflow-hidden">
          <RocketIcon className="absolute top-4 right-8 w-24 h-24 text-cyan-500/30 transform -rotate-15 animate-fly-rocket opacity-70 hidden lg:block" />
          <div className="absolute top-0 left-0 w-full h-full opacity-10" style={{backgroundImage: "radial-gradient(#fff 0.5px, transparent 0.5px), radial-gradient(#fff 0.5px, transparent 0.5px)", backgroundSize: "30px 30px, 30px 30px", backgroundPosition: "0 0, 15px 15px"}}></div>
          <div className="container mx-auto px-4 py-8 flex items-center justify-between relative z-10">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-purple-500/25 rounded-full shadow-md">
                  <MonitoringHmIcon className="w-12 h-12" />
              </div>
              <h1 className="text-4xl font-bold text-white tracking-wide font-poppins text-shadow-md">
                Monitoring HM
              </h1>
            </div>
          </div>
        </header>

        <main className="container mx-auto p-4 sm:p-6 -mt-8 relative z-20">
          <div className="bg-slate-900/70 backdrop-blur-sm rounded-lg shadow-xl overflow-hidden border border-slate-700">
            <nav className="flex border-b border-slate-700">
              <TabButton tabName="laporan" label="Laporan" />
              <TabButton tabName="report" label="Report" />
            </nav>
            <div className="p-4 sm:p-6">
              {renderContent()}
            </div>
          </div>
        </main>
      </div>
      <footer className="text-center py-4 text-gray-500 text-xs">
        by Julian Robin
      </footer>
    </div>
  );
};

export default App;