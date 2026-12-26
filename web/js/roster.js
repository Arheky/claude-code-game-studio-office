// Single source of truth for who sits where. Used by the server, the scene and the tests.
import { L } from './i18n.js';
export const DEPARTMENTS = [
  { id: 'lead', name: L('Yönetim', 'Leadership'), color: '#f5b544', roles: [
    ['main', L('Stüdyo Direktörü', 'Studio Director')], ['producer', L('Yapımcı', 'Producer')], ['creative-director', L('Kreatif Direktör', 'Creative Director')]] },
  { id: 'design', name: L('Tasarım', 'Design'), color: '#a78bfa', roles: [
    ['game-designer', L('Oyun Tasarımı', 'Game Design')], ['level-designer', L('Bölüm Tasarımı', 'Level Design')], ['economy-designer', L('Ekonomi', 'Economy')],
    ['narrative-designer', L('Anlatı', 'Narrative')], ['ui-ux-designer', L('Arayüz', 'UI / UX')]] },
  { id: 'code', name: L('Yazılım', 'Engineering'), color: '#38bdf8', roles: [
    ['technical-director', L('Teknik Direktör', 'Technical Director')], ['gameplay-programmer', L('Oynanış Kodu', 'Gameplay Code')],
    ['engine-programmer', L('Motor & Performans', 'Engine & Performance')], ['network-engineer', L('Ağ & Sunucu', 'Network & Backend')]] },
  { id: 'art', name: L('Sanat & Ses', 'Art & Audio'), color: '#fb7185', roles: [
    ['art-director', L('Sanat Direktörü', 'Art Director')], ['technical-artist', L('Teknik Sanatçı', 'Technical Artist')], ['audio-director', L('Ses', 'Audio')]] },
  { id: 'quality', name: L('Kalite & Güvenlik', 'Quality & Security'), color: '#34d399', roles: [
    ['qa-lead', L('Test', 'QA')], ['security-lead', L('Güvenlik', 'Security')], ['legal-compliance', L('Hukuk', 'Legal')]] },
  { id: 'publish', name: L('Yayın', 'Publishing'), color: '#fb923c', roles: [
    ['devops-release-engineer', L('Yayın Mühendisi', 'Release Engineer')], ['marketing-publishing', L('Pazarlama', 'Marketing')],
    ['liveops-analyst', L('Canlı Operasyon', 'Live Ops')], ['localization-lead', L('Yerelleştirme', 'Localization')]] },
  { id: 'guest', name: L('Araştırma Masaları', 'Research Desks'), color: '#94a3b8', roles: [
    ['explore', L('Kâşif', 'Explorer')], ['web', L('Web Araştırması', 'Web Research')], ['helper', L('Yardımcı Ajan', 'Helper Agent')]] },
];

export const ROLES = DEPARTMENTS.flatMap(d => d.roles.map(([id, name]) => ({ id, name, dept: d.id, color: d.color })));
const KNOWN = new Set(ROLES.map(r => r.id));

export function roleFor(agentType) {
  if (!agentType) return 'main';
  const a = String(agentType).toLowerCase().split(':').pop();
  if (KNOWN.has(a)) return a;
  if (a === 'web-fetch') return 'web';
  if (a === 'studyo-direktoru') return 'main';
  return 'helper';
}
