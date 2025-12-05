import React from 'react';
import { AnalysisMetrics } from '../types';
import { AlertTriangle, CheckCircle, TrendingUp, ShieldAlert, Lightbulb, Map, PlayCircle, Clock, Zap, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface Props {
  data: AnalysisMetrics;
}

export const AnalysisDashboard: React.FC<Props> = ({ data }) => {
  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'critical': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'high': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'medium': return 'text-insight-500 bg-insight-500/10 border-insight-500/20';
      default: return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]';
    if (score >= 50) return 'bg-insight-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]';
    return 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Urgent': return 'text-red-400 bg-red-950/30 border-red-500/30';
      case 'High': return 'text-insight-400 bg-insight-950/30 border-insight-500/30';
      default: return 'text-engineer-400 bg-engineer-950/30 border-engineer-500/30';
    }
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    let yPos = 20;

    // --- Header ---
    doc.setFontSize(22);
    doc.setTextColor(37, 99, 235); // Engineer Blue
    doc.setFont('helvetica', 'bold');
    doc.text('CodeGuardian+', margin, yPos);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.setFont('helvetica', 'normal');
    doc.text(`Relatório de Análise Técnica | ${new Date().toLocaleDateString('pt-BR')}`, margin, yPos + 6);
    yPos += 20;

    // --- Overview ---
    doc.setDrawColor(200);
    doc.setLineWidth(0.1);
    doc.line(margin, yPos - 5, pageWidth - margin, yPos - 5);

    // Security Risk
    doc.setFontSize(12);
    doc.setTextColor(50);
    doc.text('Risco de Segurança:', margin, yPos);
    
    doc.setFont('helvetica', 'bold');
    let riskColor = [34, 197, 94]; // Emerald
    if (data.securityRisk.toLowerCase() === 'critical') riskColor = [239, 68, 68];
    if (data.securityRisk.toLowerCase() === 'high') riskColor = [249, 115, 22];
    if (data.securityRisk.toLowerCase() === 'medium') riskColor = [245, 158, 11];
    
    doc.setTextColor(riskColor[0], riskColor[1], riskColor[2]);
    doc.text(data.securityRisk.toUpperCase(), margin + 45, yPos);

    // Scores
    doc.setTextColor(50);
    doc.setFont('helvetica', 'normal');
    doc.text(`Tech Debt: ${data.techDebtScore}/100`, margin + 100, yPos);
    doc.text(`Manutenibilidade: ${data.maintainability}/100`, margin + 150, yPos);
    yPos += 15;

    // --- Critical Issues ---
    doc.setFontSize(14);
    doc.setTextColor(220, 38, 38); // Red
    doc.setFont('helvetica', 'bold');
    doc.text('Pontos Críticos', margin, yPos);
    yPos += 7;
    
    doc.setFontSize(10);
    doc.setTextColor(60);
    doc.setFont('helvetica', 'normal');
    data.criticalIssues.forEach(issue => {
      const splitText = doc.splitTextToSize(`• ${issue}`, pageWidth - (margin * 2));
      doc.text(splitText, margin, yPos);
      yPos += (splitText.length * 5) + 2;
    });
    yPos += 5;

    // --- Strengths ---
    doc.setFontSize(14);
    doc.setTextColor(22, 163, 74); // Green
    doc.setFont('helvetica', 'bold');
    doc.text('Pontos Fortes', margin, yPos);
    yPos += 7;

    doc.setFontSize(10);
    doc.setTextColor(60);
    doc.setFont('helvetica', 'normal');
    data.keyStrengths.forEach(strength => {
      const splitText = doc.splitTextToSize(`• ${strength}`, pageWidth - (margin * 2));
      doc.text(splitText, margin, yPos);
      yPos += (splitText.length * 5) + 2;
    });
    yPos += 10;

    // --- Insight ---
    if (data.seniorInsight) {
      doc.setFillColor(245, 247, 250);
      doc.rect(margin, yPos, pageWidth - (margin * 2), 25, 'F');
      
      doc.setFontSize(11);
      doc.setTextColor(37, 99, 235);
      doc.setFont('helvetica', 'bolditalic');
      doc.text('Insight do Sênior:', margin + 5, yPos + 8);
      
      doc.setFontSize(10);
      doc.setTextColor(60);
      doc.setFont('helvetica', 'italic');
      const insightText = doc.splitTextToSize(`"${data.seniorInsight}"`, pageWidth - (margin * 2) - 10);
      doc.text(insightText, margin + 5, yPos + 15);
      
      yPos += Math.max(35, (insightText.length * 5) + 20);
    }

    // --- Roadmap Table ---
    if (data.roadmap && data.roadmap.length > 0) {
      doc.setFontSize(14);
      doc.setTextColor(30);
      doc.setFont('helvetica', 'bold');
      doc.text('Roadmap de Melhoria', margin, yPos);
      yPos += 5;

      const tableData = data.roadmap.map(item => [
        item.priority,
        item.action,
        item.effort,
        item.impact
      ]);

      autoTable(doc, {
        startY: yPos,
        head: [['Prioridade', 'Ação', 'Esforço', 'Impacto']],
        body: tableData,
        headStyles: { fillColor: [37, 99, 235], textColor: 255 },
        styles: { fontSize: 9, cellPadding: 3 },
        columnStyles: {
          0: { fontStyle: 'bold', cellWidth: 30 },
          1: { cellWidth: 'auto' },
          2: { cellWidth: 25 },
          3: { cellWidth: 25 }
        },
        didParseCell: (data) => {
          if (data.section === 'body' && data.column.index === 0) {
            const priority = data.cell.raw;
            if (priority === 'Urgent') data.cell.styles.textColor = [220, 38, 38];
            if (priority === 'High') data.cell.styles.textColor = [217, 119, 6];
            if (priority === 'Medium') data.cell.styles.textColor = [37, 99, 235];
          }
        }
      });
    }

    doc.save('CodeGuardian_Report.pdf');
  };

  return (
    <div className="mt-6 bg-space-900/40 rounded-2xl border border-white/5 w-full font-sans animate-fade-in overflow-hidden shadow-2xl backdrop-blur-sm">
      
      {/* Header */}
      <div className="p-5 border-b border-white/5 flex items-center justify-between bg-space-900/50">
        <div className="flex items-center gap-4">
          <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-purple-400" />
            Code Health
          </h3>
          <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold border uppercase tracking-wide ${getRiskColor(data.securityRisk)}`}>
            {data.securityRisk} Risk
          </span>
        </div>
        
        <button 
          onClick={generatePDF}
          className="group flex items-center gap-1.5 px-3 py-1.5 bg-space-800 hover:bg-engineer-600 text-gray-300 hover:text-white rounded-lg border border-white/10 transition-all duration-300 active:scale-95 text-xs font-semibold"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Gerar PDF</span>
        </button>
      </div>

      <div className="p-5 space-y-8">
        {/* Scores */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="flex justify-between text-xs text-gray-400 mb-2 font-medium uppercase tracking-wide">
              <span>Tech Debt</span>
              <span>{data.techDebtScore}/100</span>
            </div>
            <div className="h-2.5 w-full bg-space-800 rounded-full overflow-hidden border border-white/5">
              <div 
                className={`h-full rounded-full ${getScoreColor(data.techDebtScore)} transition-all duration-1000 ease-out`} 
                style={{ width: `${data.techDebtScore}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs text-gray-400 mb-2 font-medium uppercase tracking-wide">
              <span>Manutenibilidade</span>
              <span>{data.maintainability}/100</span>
            </div>
            <div className="h-2.5 w-full bg-space-800 rounded-full overflow-hidden border border-white/5">
              <div 
                className={`h-full rounded-full ${getScoreColor(data.maintainability)} transition-all duration-1000 ease-out`} 
                style={{ width: `${data.maintainability}%` }}
              />
            </div>
          </div>
        </div>

        {/* Issues & Strengths */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-4 hover:bg-red-500/10 transition-colors">
            <h4 className="text-red-400 text-xs font-bold uppercase mb-3 flex items-center gap-2">
              <ShieldAlert className="w-3.5 h-3.5" /> Pontos Críticos
            </h4>
            <ul className="space-y-2.5">
              {data.criticalIssues.map((issue, idx) => (
                <li key={idx} className="text-xs text-gray-300 flex items-start gap-2.5 leading-relaxed">
                  <div className="w-1 h-1 rounded-full bg-red-500 mt-1.5 shrink-0 shadow-[0_0_5px_rgba(239,68,68,0.8)]"></div>
                  {issue}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4 hover:bg-emerald-500/10 transition-colors">
            <h4 className="text-emerald-400 text-xs font-bold uppercase mb-3 flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5" /> Pontos Fortes
            </h4>
            <ul className="space-y-2.5">
              {data.keyStrengths.map((strength, idx) => (
                <li key={idx} className="text-xs text-gray-300 flex items-start gap-2.5 leading-relaxed">
                  <div className="w-1 h-1 rounded-full bg-emerald-500 mt-1.5 shrink-0 shadow-[0_0_5px_rgba(16,185,129,0.8)]"></div>
                  {strength}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Senior Insight */}
        {data.seniorInsight && (
          <div className="relative bg-gradient-to-br from-space-800 to-space-900 border border-insight-600/20 rounded-xl p-6 shadow-lg group hover:border-insight-600/40 transition-all duration-300">
            <div className="absolute -top-3 left-4 bg-space-950 px-3 py-1 flex items-center gap-2 text-[10px] font-bold text-insight-500 border border-insight-600/30 rounded-full uppercase tracking-wider shadow-xl">
               <Lightbulb className="w-3 h-3 fill-insight-500/20" /> Insight do Sênior
            </div>
            <p className="text-sm text-gray-200 italic leading-7 font-serif text-opacity-90">
              "{data.seniorInsight}"
            </p>
          </div>
        )}

        {/* Roadmap */}
        {data.roadmap && data.roadmap.length > 0 && (
          <div>
            <h4 className="text-gray-500 text-[10px] font-bold uppercase mb-3 flex items-center gap-2 tracking-widest pl-1">
              <Map className="w-3 h-3" /> Roadmap de Melhoria
            </h4>
            <div className="overflow-x-auto rounded-xl border border-white/5 bg-space-900/30">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] text-gray-500 uppercase tracking-wider bg-space-900/50">
                    <th className="py-3 pl-4 font-semibold">Prioridade</th>
                    <th className="py-3 font-semibold">Ação</th>
                    <th className="py-3 font-semibold">Esforço</th>
                    <th className="py-3 text-right pr-4 font-semibold">Impacto</th>
                  </tr>
                </thead>
                <tbody className="text-xs text-gray-300">
                  {data.roadmap.map((item, idx) => (
                    <tr key={idx} className="border-b border-white/5 last:border-0 hover:bg-space-800/50 transition-colors">
                      <td className="py-3.5 pl-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${getPriorityColor(item.priority)}`}>
                          {item.priority === 'Urgent' ? 'Urgente' : item.priority === 'High' ? 'Alto' : 'Médio'}
                        </span>
                      </td>
                      <td className="py-3.5 font-medium">{item.action}</td>
                      <td className="py-3.5 text-gray-500 text-[11px]">{item.effort}</td>
                      <td className="py-3.5 text-right pr-4 text-gray-400 text-[11px]">{item.impact}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Mini Course */}
        {data.miniCourse && (
          <div className="bg-space-800/50 border border-white/5 rounded-xl p-4 flex flex-col md:flex-row items-center gap-5 hover:border-engineer-500/30 hover:bg-space-800 transition-all duration-300 cursor-pointer group shadow-lg">
            <div className="relative w-full md:w-32 h-20 bg-space-950 rounded-lg flex items-center justify-center border border-white/10 group-hover:border-engineer-500/30 transition-colors shrink-0 overflow-hidden">
               <div className="absolute inset-0 bg-engineer-600/10 group-hover:bg-engineer-600/20 transition-colors"></div>
               <PlayCircle className="w-8 h-8 text-gray-400 group-hover:text-engineer-500 transition-colors relative z-10" />
               <div className="absolute bottom-1 right-1 bg-black/90 px-1.5 py-0.5 rounded text-[8px] text-white font-mono font-medium tracking-tight border border-white/10">05:00</div>
            </div>
            <div className="flex-1 text-center md:text-left w-full">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-1.5">
                 <span className="text-[9px] font-bold uppercase text-engineer-400 bg-engineer-950/50 px-1.5 py-0.5 rounded border border-engineer-500/20 tracking-wide">Mini-Curso</span>
                 <span className="text-[9px] text-gray-500 flex items-center gap-1 uppercase tracking-wide"><Zap size={10}/> {data.miniCourse.topic}</span>
              </div>
              <h4 className="font-bold text-gray-100 group-hover:text-engineer-400 transition-colors text-sm">{data.miniCourse.title}</h4>
              <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">{data.miniCourse.description}</p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};