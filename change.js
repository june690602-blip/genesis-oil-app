/* '엔진오일 갈았어요' — 지금 주행거리를 미리 넣어 두고, 기록하기 전에 한 번 확인한다.
 *
 * 브라우저에서는 window.OilChange 로, 시험(node)에서는 require 로 쓴다.
 * 추정 주행거리는 app.js 가 계산해 넘긴다 — 식(src/estimate.py 와 같은 식)을 한 곳에만 둔다.
 */
(function (root) {
  'use strict';

  var nf = new Intl.NumberFormat('ko-KR');
  function km(n) { return nf.format(n) + ' km'; }

  var TAIL = ' 교체할 때 계기판 숫자와 다르면 고쳐주세요. 오늘 날짜로 기록됩니다.';

  /**
   * 미리 넣어 둘 지금 주행거리 { km, measured, hint }.
   * 오늘 읽은 실측(클라우드가 00:10 에 차에서 읽은 값 등)이 있으면 그 값, 없으면 넘겨받은 추정값.
   */
  function prefill(odo, today, estimatedKm) {
    if (odo.last_measured_date === today) {
      return { km: odo.last_measured_km, measured: true, hint: '오늘 실측한 주행거리를 넣었습니다.' + TAIL };
    }
    return {
      km: estimatedKm,
      measured: false,
      hint: odo.last_measured_date.slice(5) + ' 실측에 하루 평균을 더한 추정값을 넣었습니다.' + TAIL
    };
  }

  /** 교체를 기록하기 전에 물을 글. gapKm 이 있으면(추정과 크게 다름) 오타인지도 함께 묻는다. */
  function confirmText(changeKm, today, intervalKm, gapKm) {
    var lines = [
      '엔진오일 교체를 이렇게 기록할까요?',
      '',
      '교체 주행거리: ' + km(changeKm),
      '교체일: ' + today + ' (오늘)',
      '다음 교체: ' + km(changeKm + intervalKm)
    ];
    if (gapKm) {
      lines.push('', '예상 주행거리와 ' + km(Math.abs(gapKm)) + ' 차이 납니다. 계기판 숫자가 맞나요?');
    }
    return lines.join('\n');
  }

  var api = { prefill: prefill, confirmText: confirmText };
  if (typeof module === 'object' && module.exports) { module.exports = api; } else { root.OilChange = api; }
})(this);
