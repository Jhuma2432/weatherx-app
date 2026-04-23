<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>WeatherX — Global Live Weather</title>
  <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Rajdhani:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
</head>
<body>


<div class="loader-overlay" id="loader">
  <div class="loader-3d"></div>
  <p class="loader-txt">ACQUIRING WEATHER DATA…</p>
</div>


<div class="toast" id="toast"><span id="toastIco">🔄</span><span id="toastMsg">Updated</span></div>


<div class="bg">
  <div class="bg-base"></div>
  <div class="grid-floor"></div>
  <div class="grid-top"></div>
  <div class="orb orb1"></div><div class="orb orb2"></div><div class="orb orb3"></div>
  <div class="scan-beam"></div>
</div>
<div class="scanline"></div>

<div class="wrap">


<header>
  <div class="logo">
    <div class="logo-hex">🌐</div>
    <div class="logo-txt">
      <span class="logo-name">WEATHERX</span>
      <span class="logo-sub">Global Live Weather Intelligence</span>
    </div>
  </div>
  <div class="hdr-right">
    <div class="live-badge"><div class="ldot" id="ldot"></div>LIVE</div>
    <div class="hdr-clock">
      <div class="clk-time" id="clkTime">--:--:--</div>
      <div class="clk-date" id="clkDate">---</div>
    </div>
  </div>
</header>


<div class="mode-tabs">
  <div class="mtab active" id="tabBD" onclick="switchMode('bd')">
    <span class="mtab-ico">🇧🇩</span>Bangladesh
  </div>
  <div class="mtab" id="tabWorld" onclick="switchMode('world')">
    <span class="mtab-ico">🌍</span>World Search
  </div>
</div>


<div class="ctrl-bar">
  <div class="cr-ring">
    <svg viewBox="0 0 28 28"><circle class="cr-track" cx="14" cy="14" r="13"/><circle class="cr-fill" id="crFill" cx="14" cy="14" r="13"/></svg>
    <div class="cr-lbl" id="crLbl">5m</div>
  </div>
  <div class="lc">Refresh in <strong id="cdTxt">5:00</strong></div>
  <div class="lsep"></div>
  <div class="lc">Updated: <strong id="luTxt">—</strong></div>
  <div class="lsep"></div>
  <button class="rbtn" id="rBtn" onclick="manualRefresh()">
    REFRESH
  </button>
  <button class="tbtn" onclick="toggleAuto()">
    <span id="tLbl">Auto</span><div class="tpill" id="tPill"></div>
  </button>
</div>


<div class="search-panel" id="panelBD">
  <div class="slbl">Bangladesh Cities</div>
  <div class="srow">
    <input class="sinput" type="text" id="bdInput" placeholder="Enter Bangladesh city name…" onkeydown="if(event.key==='Enter')searchBD()">
    <button class="sbtn" onclick="searchBD()">SEARCH</button>
  </div>
</div>

<div class="search-panel hidden" id="panelWorld">
  <div class="slbl">Search Any City Worldwide</div>
  <div class="world-search-wrap">
    <div class="srow">
      <input class="sinput" type="text" id="worldInput" placeholder="Type any city..." onkeydown="handleWorldKey(event)" oninput="onWorldInput()">
      <button class="sbtn" onclick="searchWorld()">SEARCH</button>
    </div>
    <div class="autocomplete-box" id="acBox"></div>
  </div>
</div>

<div class="err" id="errBox"></div>

<div class="info-strip" id="infoStrip">
  <span id="stripFlag" class="flag">🇧🇩</span>
  <span id="stripTxt">Bangladesh Dashboard</span>
  <span class="mode-indicator" id="modeInd">BD MODE</span>
</div>


<div class="main-card" id="mainCard">
  <div class="hud hud-tl"></div><div class="hud hud-tr"></div>
  <div class="hud hud-bl"></div><div class="hud hud-br"></div>
  <div class="temp-ring"></div>
  <div class="main-grid">
    <div class="main-left">
      <div class="city-name" id="cName">—</div>
      <div class="city-sub">
        <span class="country-flag" id="cFlag">🇧🇩</span>
        <span class="city-region" id="cRegion">Loading…</span>
        <span class="city-coords" id="cCoords"></span>
      </div>
      <div class="wicon-wrap"><span class="wicon" id="wIcon">⛅</span></div>
      <div class="wdesc" id="wDesc">Acquiring data…</div>
      <div class="last-upd">Updated: <span id="luInline">—</span></div>
    </div>
    <div class="main-right">
      <div class="temp-val" id="mainTemp">—°</div>
      <div class="temp-feels" id="mainFeels">Feels like —</div>
      <div class="temp-range" id="mainRange">H: — / L: —</div>
    </div>
  </div>
  <div class="stats-row">
    <div class="stat"><span class="stat-ico">💧</span><div class="stat-lbl">Humidity</div><div class="stat-val" id="sHum">—</div></div>
    <div class="stat"><span class="stat-ico">💨</span><div class="stat-lbl">Wind</div><div class="stat-val" id="sWind">—</div></div>
    <div class="stat"><span class="stat-ico">🌡</span><div class="stat-lbl">Pressure</div><div class="stat-val" id="sPres">—</div></div>
    <div class="stat"><span class="stat-ico">💦</span><div class="stat-lbl">Precip</div><div class="stat-val" id="sRain">—</div></div>
  </div>
</div>


<div class="g3">
  <div class="gc" id="sunCard">
    <div class="ct">Sun Cycle</div>
    <svg class="sun-arc-svg" viewBox="0 0 260 72" fill="none">
      <path id="arcPath" d="M20 68 Q130 -8 240 68" stroke="rgba(255,204,0,0.5)" stroke-width="2" fill="none" stroke-dasharray="340" stroke-dashoffset="200"/>
      <circle id="sunOrb" cx="130" cy="16" r="8" fill="#ffcc00"/>
    </svg>
    <div class="sun-row">
      <div class="sun-item"><div class="sun-lbl">Sunrise</div><div class="sun-time" id="srTime">—</div></div>
      <div class="sun-mid"><div class="daylen-val" id="dayLen">—</div></div>
      <div class="sun-item"><div class="sun-lbl">Sunset</div><div class="sun-time" id="ssTime">—</div></div>
    </div>
  </div>

  <div class="gc" id="uvCard">
    <div class="ct">UV Index</div>
    <div class="uv-num" id="uvNum">—</div>
    <div class="uv-lbl" id="uvLbl">Loading…</div>
    <div class="uv-bar"><div class="uv-dot" id="uvDot"></div></div>
  </div>

  <div class="gc" id="aqiCard">
    <div class="ct">Air Quality</div>
    <div class="aqi-top">
      <div class="aqi-circle" id="aqiCircle"><div class="aqi-num" id="aqiNum">—</div></div>
      <div><div class="aqi-st" id="aqiSt">Loading…</div></div>
    </div>
    <div class="poll-grid">
      <div class="poll"><div class="poll-lbl">PM2.5</div><div class="poll-val" id="pm25">—</div></div>
      <div class="poll"><div class="poll-lbl">PM10</div><div class="poll-val" id="pm10">—</div></div>
      <div class="poll"><div class="poll-lbl">NO₂</div><div class="poll-val" id="no2">—</div></div>
    </div>
  </div>
</div>


<div class="fc" id="fCard">
  <div class="ct">7-Day Forecast</div>
  <div class="frow" id="fRow"></div>
</div>


<div class="g2">
  <div class="gc" id="windCard">
    <div class="ct">Wind Status</div>
    <div class="compass-wrap">
      <div class="compass3d">
        <div class="c-lbl N">N</div><div class="c-lbl S">S</div>
        <div class="c-lbl E">E</div><div class="c-lbl W">W</div>
        <div class="c-needle" id="needle"></div>
        <div class="c-dot"></div>
      </div>
      <div class="wind-stats">
        <div class="ws-row"><span class="ws-lbl">Speed</span><span class="ws-val" id="wSpd">—</span></div>
        <div class="ws-row"><span class="ws-lbl">Direction</span><span class="ws-val" id="wDir">—</span></div>
      </div>
    </div>
  </div>

  <div class="gc" id="atmCard">
    <div class="ct">Atmospheric</div>
    <div class="atm-row"><span class="atm-lbl">🌡 Dew Point</span><span class="atm-val" id="aDew">—</span></div>
    <div class="atm-row"><span class="atm-lbl">👁 Visibility</span><span class="atm-val" id="aVis">—</span></div>
    <div class="atm-row"><span class="atm-lbl">☁ Cloud Cover</span><span class="atm-val" id="aCloud">—</span></div>
  </div>
</div>

<div class="g4">
  <div class="mc"><div class="mc-lbl">Humidity</div><div class="mc-val" id="mcHum">—</div><div class="mc-desc" id="mcHumD">—</div><div class="mc-bar"><div class="mc-fill" id="mHBar"></div></div></div>
  <div class="mc"><div class="mc-lbl">UV Index</div><div class="mc-val" id="mcUV">—</div><div class="mc-desc" id="mcUVD">—</div><div class="mc-bar"><div class="mc-fill" id="mUBar"></div></div></div>
  <div class="mc"><div class="mc-lbl">Dew Point</div><div class="mc-val" id="mcDew">—</div><div class="mc-desc">Condensation</div><div class="mc-bar"><div class="mc-fill" id="mDBar"></div></div></div>
  <div class="mc"><div class="mc-lbl">Rain Forecast</div><div class="mc-val" id="mcRain">—</div><div class="mc-desc" id="mcRainD">—</div><div class="mc-bar"><div class="mc-fill" id="mRBar"></div></div></div>
</div>

</div>

<script src="script.js"></script>
</body>
</html>