/* 부품 자동구매 결과 한 줄 — purchase.json(PC 의 parts_order 가 남김)을 사람이 읽을 글로 바꾼다.
 *
 * 브라우저에서는 window.OilPurchase 로, 시험(node)에서는 require 로 쓴다.
 */
(function (root) {
  'use strict';

  var ZONE = 'Asia/Seoul';
  var nf = new Intl.NumberFormat('ko-KR');

  /** ISO 시각 → 한국 시각 'MM-DD HH:mm' */
  function when(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: ZONE, month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(d).forEach(function (p) { parts[p.type] = p.value; });
    return parts.month + '-' + parts.day + ' ' + parts.hour + ':' + parts.minute;
  }

  /**
   * 보여 줄 { kind, text } 또는 null(보여 줄 것 없음).
   * 지난 교체 주기의 기록(change_km 이 지금 마지막 교체 km 와 다름)은 감춘다.
   */
  function describe(p, currentChangeKm) {
    if (!p || !p.status) return null;
    if (p.change_km && currentChangeKm && p.change_km !== currentChangeKm) return null;
    var head = when(p.at);
    if (p.status === 'paid') {
      return {
        kind: 'good',
        text: head + ' 결제 완료'
          + (p.total_price ? ' · ' + nf.format(p.total_price) + '원' : '')
          + (p.order_no ? ' · 주문번호 ' + p.order_no : '')
      };
    }
    if (p.status === 'check') {
      return { kind: 'warn', text: head + ' 확인 필요 · ' + (p.detail || '네이버페이 주문내역 확인') };
    }
    return { kind: 'bad', text: head + ' 실패 · ' + (p.detail || '사유 모름') };
  }

  var api = { describe: describe, when: when };
  if (typeof module === 'object' && module.exports) { module.exports = api; } else { root.OilPurchase = api; }
})(this);
