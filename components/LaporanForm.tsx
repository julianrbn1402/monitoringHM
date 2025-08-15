import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ReportEntry, Shift, Material } from '../types';
import { SHIFT_TIMES, MATERIAL_CONFIG } from '../constants';

interface LaporanFormProps {
  onAddReport: (report: ReportEntry) => void;
  allReports: ReportEntry[];
}

interface InputFieldProps {
  label: string;
  id: string;
  children: React.ReactNode;
  isRequired?: boolean;
}

const InputField: React.FC<InputFieldProps> = ({ label, id, children, isRequired }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">
      {label}
      {isRequired && <span className="text-red-400 font-semibold ml-1">* Wajib diisi</span>}
    </label>
    {children}
  </div>
);

interface CalculatedFieldProps {
  label: string;
  value: string | number;
  unit: string;
}

const CalculatedField: React.FC<CalculatedFieldProps> = ({ label, value, unit }) => (
  <div className="p-3 bg-slate-800 rounded-md border border-slate-700">
    <p className="text-sm font-medium text-gray-400">{label}</p>
    <p className="text-xl font-bold text-cyan-400">{value} <span className="text-sm font-normal text-gray-300">{unit}</span></p>
  </div>
);

const UNIT_OPTIONS = [
  'EX1217', 'EX1204', 'EX1197', 'EX1191', 'EX1082', 'EX1104', 'EX1148', 
  'EX1301', 'EX1065', 'EX1169', 'EX1233', 'EX2380'
];


const LaporanForm: React.FC<LaporanFormProps> = ({ onAddReport, allReports }) => {
  const [tanggal, setTanggal] = useState('');
  const [shift, setShift] = useState<Shift>('Shift 1');
  const [waktu, setWaktu] = useState<string>(SHIFT_TIMES['Shift 1'][0]);
  const [unit, setUnit] = useState(UNIT_OPTIONS[0]);
  const [material, setMaterial] = useState<Material>('ON Kat. 1');
  const [jumlahRitase, setJumlahRitase] = useState<string>('');
  const [hmAwal, setHmAwal] = useState<string>('');
  const [hmAkhir, setHmAkhir] = useState<string>('');
  const [delayWaitEquipment, setDelayWaitEquipment] = useState('');
  const [problemProductivity, setProblemProductivity] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Set date to today in YYYY-MM-DD format for the date input
    setTanggal(new Date().toISOString().split('T')[0]);
  }, []);
  
  const isShiftStartTime = useMemo(() => waktu === '06:00' || waktu === '18:00', [waktu]);
  
  useEffect(() => {
    if (!isShiftStartTime && unit) {
      const lastReportForUnit = allReports
        .filter(r => r.unit.toLowerCase() === unit.toLowerCase())
        .sort((a, b) => new Date(b.id).getTime() - new Date(a.id).getTime())[0];
      
      if (lastReportForUnit) {
        setHmAwal(lastReportForUnit.hmAkhir.toFixed(1));
      } else {
        setHmAwal(''); // Force manual input if no prior data
      }
    } else if (isShiftStartTime) {
        setHmAwal('');
    }
  }, [unit, waktu, allReports, isShiftStartTime]);

  const handleShiftChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newShift = e.target.value as Shift;
    setShift(newShift);
    setWaktu(SHIFT_TIMES[newShift][0]);
  };

  const selisihHM = useMemo(() => {
    const awal = parseFloat(hmAwal);
    const akhir = parseFloat(hmAkhir);
    if (!isNaN(awal) && !isNaN(akhir) && akhir >= awal) {
      return parseFloat((akhir - awal).toFixed(1));
    }
    return 0;
  }, [hmAwal, hmAkhir]);

  const lamaDelay = useMemo(() => {
    if (selisihHM > 0) {
      const delay = (1 - selisihHM) * 60;
      return parseFloat(Math.max(0, delay).toFixed(1));
    }
    return 60;
  }, [selisihHM]);

  const productivity = useMemo(() => {
    const ritase = parseInt(jumlahRitase);
    const { ritaseFactor } = MATERIAL_CONFIG[material];
    if (!isNaN(ritase) && selisihHM > 0) {
      return parseFloat(((ritase * ritaseFactor) / selisihHM).toFixed(1));
    }
    return 0;
  }, [jumlahRitase, selisihHM, material]);

  const isDelayInputEnabled = selisihHM < 1;
  const isProblemInputEnabled = useMemo(() => {
    if (material === 'Rehandling CC') {
      return false;
    }
    const { productivityTarget } = MATERIAL_CONFIG[material];
    return productivity > 0 && productivity < productivityTarget;
  }, [productivity, material]);
  
  useEffect(() => {
    if (!isDelayInputEnabled) setDelayWaitEquipment('');
  }, [isDelayInputEnabled]);

  useEffect(() => {
    if (!isProblemInputEnabled) setProblemProductivity('');
  }, [isProblemInputEnabled]);


  const resetForm = useCallback(() => {
    // Keep shift, date, and unit, reset others
    const currentWaktu = SHIFT_TIMES[shift][0];
    setWaktu(currentWaktu);
    setMaterial('ON Kat. 1');
    setJumlahRitase('');
    setHmAwal('');
    setHmAkhir('');
    setDelayWaitEquipment('');
    setProblemProductivity('');
  }, [shift]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if(isSubmitting) return;

    // Basic Validation
    if(!tanggal || !unit || !jumlahRitase || !hmAwal || !hmAkhir) {
        alert("Harap lengkapi semua field yang wajib diisi (Tanggal, Unit, Ritase, HM Awal, HM Akhir).");
        return;
    }
    
    // Conditional Validation for Delay
    if (isDelayInputEnabled && !delayWaitEquipment.trim()) {
      alert("Karena HM kurang dari 1, mohon isi field 'Problem: Delay/Hujan/Breakdown'.");
      return;
    }
    
    // Conditional Validation for Productivity
    if (isProblemInputEnabled && !problemProductivity.trim()) {
      alert(`Karena Productivity kurang dari ${MATERIAL_CONFIG[material].productivityTarget}, mohon isi field 'Problem: Productivity'.`);
      return;
    }
    
    setIsSubmitting(true);
    const newReport: ReportEntry = {
      id: new Date().toISOString(),
      tanggal,
      shift,
      waktu,
      unit,
      material,
      jumlahRitase: parseInt(jumlahRitase) || 0,
      hmAwal: parseFloat(hmAwal) || 0,
      hmAkhir: parseFloat(hmAkhir) || 0,
      selisihHM,
      lamaDelay,
      productivity,
      delayWaitEquipment,
      problemProductivity,
    };
    onAddReport(newReport);
    resetForm();
    setIsSubmitting(false);
  };
  
  const currentMaterialConfig = MATERIAL_CONFIG[material];
  const inputBaseClasses = "w-full p-2 bg-slate-800 border border-slate-600 text-gray-200 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <InputField label="Tanggal" id="tanggal">
            <input type="date" id="tanggal" value={tanggal} onChange={(e) => setTanggal(e.target.value)} required className={inputBaseClasses} />
        </InputField>
        <InputField label="Shift" id="shift">
            <select id="shift" value={shift} onChange={handleShiftChange} className={inputBaseClasses}>
                <option>Shift 1</option>
                <option>Shift 2</option>
            </select>
        </InputField>
         <InputField label="Waktu" id="waktu">
            <select id="waktu" value={waktu} onChange={(e) => setWaktu(e.target.value)} className={inputBaseClasses}>
                {SHIFT_TIMES[shift].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
        </InputField>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 items-end">
         <InputField label="Unit" id="unit">
            <select id="unit" value={unit} onChange={(e) => setUnit(e.target.value)} className={inputBaseClasses}>
                {UNIT_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
         </InputField>
         <InputField label="Material" id="material">
            <select id="material" value={material} onChange={(e) => setMaterial(e.target.value as Material)} className={inputBaseClasses}>
                <option value="ON Kat. 1">ON Kat. 1</option>
                <option value="ON/Daywork Kat. 2">ON/Daywork Kat. 2</option>
                <option value="MD/Daywork">MD/Daywork</option>
                <option value="Rehandling CC">Rehandling CC</option>
            </select>
       </InputField>
          <InputField label="Jumlah Ritase" id="jumlahRitase">
            <input type="number" id="jumlahRitase" value={jumlahRitase} onChange={(e) => setJumlahRitase(e.target.value)} placeholder="0" required className={inputBaseClasses} />
         </InputField>
          <InputField label="HM Awal" id="hmAwal">
            <input type="number" step="0.1" id="hmAwal" value={hmAwal} onChange={(e) => setHmAwal(e.target.value)} required readOnly={!isShiftStartTime && !!hmAwal} placeholder="Contoh: 1000.2" className={`${inputBaseClasses} ${!isShiftStartTime && !!hmAwal ? 'bg-slate-700 opacity-70' : ''}`} />
         </InputField>
          <InputField label="HM Akhir" id="hmAkhir">
            <input type="number" step="0.1" id="hmAkhir" value={hmAkhir} onChange={(e) => setHmAkhir(e.target.value)} required placeholder="Contoh: 1001.2" className={inputBaseClasses} />
         </InputField>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <CalculatedField label="HM" value={selisihHM} unit="jam"/>
        <CalculatedField label="Lama Delay" value={lamaDelay} unit="menit"/>
        <CalculatedField label="Productivity" value={productivity} unit="bcm/jam"/>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InputField label="Problem: Delay/Hujan/Breakdown" id="delayWaitEquipment" isRequired={isDelayInputEnabled}>
            <textarea id="delayWaitEquipment" value={delayWaitEquipment} onChange={(e) => setDelayWaitEquipment(e.target.value)} rows={3} disabled={!isDelayInputEnabled} placeholder="Isi jika HM < 1" className={`${inputBaseClasses} transition-opacity ${!isDelayInputEnabled ? 'bg-slate-700 opacity-50 cursor-not-allowed' : ''}`}></textarea>
        </InputField>
        <InputField label="Problem: Productivity" id="problemProductivity" isRequired={isProblemInputEnabled}>
            <textarea id="problemProductivity" value={problemProductivity} onChange={(e) => setProblemProductivity(e.target.value)} rows={3} disabled={!isProblemInputEnabled} placeholder={material === 'Rehandling CC' ? 'Tidak perlu diisi untuk Rehandling' : `Isi jika Productivity < ${currentMaterialConfig.productivityTarget} bcm/jam`} className={`${inputBaseClasses} transition-opacity ${!isProblemInputEnabled ? 'bg-slate-700 opacity-50 cursor-not-allowed' : ''}`}></textarea>
        </InputField>
      </div>

      <div className="flex justify-end pt-4">
        <button type="submit" disabled={isSubmitting} className="px-8 py-3 bg-purple-600 text-white font-bold rounded-lg shadow-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-all duration-300 disabled:bg-purple-800 disabled:cursor-not-allowed">
            {isSubmitting ? 'Menyimpan...' : 'Simpan Laporan'}
        </button>
      </div>
    </form>
  );
};

export default LaporanForm;