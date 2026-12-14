(function () {
  'use strict';

  function alignTitlePlate() {
    var plate = document.querySelector('#rec3750052201 .tn-group[data-group-id="1788794946535000001"]');
    var artboard = document.querySelector('#rec3750052201 .t396__artboard');
    if (!plate || !artboard) return;

    var header = document.querySelector('#pm-menu .pm-header');
    var menuRect = header ? header.getBoundingClientRect() : null;
    var artRect = artboard.getBoundingClientRect();

    plate.style.transform = 'none';
    var plateRect = plate.getBoundingClientRect();

    var desiredRight = (menuRect && menuRect.width > 0)
      ? menuRect.right
      : artRect.right - 15;
    var dx = desiredRight - plateRect.right;

    var targetTop = plateRect.top + plateRect.height;
    var maxTop = artRect.bottom - 10 - plateRect.height;
    if (targetTop > maxTop) targetTop = maxTop;
    var dy = targetTop - plateRect.top;

    plate.style.transform = 'translate(' + Math.round(dx) + 'px, ' + Math.round(dy) + 'px)';
  }

  window.addEventListener('load', alignTitlePlate);
  window.addEventListener('resize', alignTitlePlate);
  setTimeout(alignTitlePlate, 400);
  setTimeout(alignTitlePlate, 1200);
})();
