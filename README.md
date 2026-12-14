<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="presentation/assets/logo/builders-of-things-white.svg">
  <img src="presentation/assets/logo/builders-of-things-black.svg" alt="Builders of Things" width="360">
</picture>

<h3>AI Agents in Industrial IoT</h3>
<p><i>One-day hands-on workshop · AFIA × Coreflux · Aveiro</i></p>

<p>
  <img src="https://img.shields.io/badge/Coreflux-LoT_Notebooks-eb470b?style=flat-square" alt="LoT">
  <img src="https://img.shields.io/badge/languages-PT_%7C_EN-1f2328?style=flat-square" alt="PT | EN">
  <img src="https://img.shields.io/badge/setup-browser_%2B_VS_Code-2ea44f?style=flat-square" alt="setup">
  <img src="https://img.shields.io/badge/license-GPL--3.0-6e7781?style=flat-square" alt="GPL-3.0">
</p>

<p><sub>powered by</sub><br>
<a href="https://coreflux.org">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="presentation/assets/logo/coreflux-horizontal-light.png">
    <img src="presentation/assets/logo/coreflux-horizontal-dark.png" alt="Coreflux" width="150">
  </picture>
</a></p>

<p><b>English</b> · <a href="README.pt.md">Português</a></p>
<p><a href="#before-the-day">Before the day</a> &nbsp;·&nbsp; <a href="#on-the-day">On the day</a> &nbsp;·&nbsp; <a href="#the-day-at-a-glance">Agenda</a> &nbsp;·&nbsp; <a href="#plant-reference">Plant reference</a></p>

</div>

---

Everything a participant needs for the one-day **«Builders of Things: Uso de Agentes em IoT Industrial»** workshop: the slides, the activities and the LoT notebooks. The live example is an automotive component plant in Aveiro: a stamping press, a spot-welding cell, a paint curing oven, a tightening station, vision inspection, the MES and the site utilities.

> [!NOTE]
> You run no servers. The plant is a shared simulator, and your broker comes from the workshop's Coreflux Portal event organisation.

## Before the day

- **A laptop with a web browser.**
- **This repository**, cloned or downloaded as a ZIP and unpacked:
  ```bash
  git clone https://github.com/CorefluxCommunity/builders-of-things.git
  ```
- **Visual Studio Code with the Coreflux LoT Notebooks extension** (search for *LoT Notebooks* in the Extensions view), or **Coreflux HUB** in the browser.
- **Access to the workshop's Coreflux Portal event organisation**, where your broker for the day is.

## On the day

1. **Open the presentation.** Double-click [`index.html`](index.html), pick **PT** or **EN** and press **Start**. The day page links the slides for Blocks 1 to 9 and the activities. Arrow keys change step, `F` goes full screen. No server or internet needed. (In VS Code, use the Live Preview extension: the built-in browser may not follow links between local pages.)
2. **Connect to your broker** from the Coreflux Portal, with the host and credentials shown there, in VS Code (LoT Notebooks) or in Coreflux HUB.
3. **Run notebook `00-setup.lotnb`** with the values your instructor hands out: `PLANT_HOST`, `OPCUA_ENDPOINT`, your `PARTICIPANT_ID`, the two historian passwords and the LLM API key. Six cells, then check with `-listEnv` and `-listSecrets`.
4. **Deploy the notebooks in order**, as the day page shows: `01` to `04` in the morning, `05` and `06` in the afternoon.

Notebooks are in [`lot-project/en/`](lot-project/en/) and [`lot-project/pt/`](lot-project/pt/). Only the explanations are translated; the LoT code, topics and names are identical. Open one language only: both folders define the same connectors, models and actions.

| Notebook | When | What you deploy |
|---|---|---|
| `00-setup` | Block 2 | The settings and secrets for your broker. |
| `01-connectors-ot` | Block 3 | Modbus TCP (press, utilities), Siemens S7 (welding), OPC UA (oven, with a bounded writable setpoint), optional EtherNet/IP (tightening), and the `PlantFeed` bridge for vision and MES. Then the **live layer** Actions that publish the raw tags to the UNS: without them the UNS stays empty. |
| `02-uns-models` | Block 4 | The ISA-95 UNS models and KPI models, and the `PlantOverview` dashboard (**HUB → Dashboards**). |
| `03-kpi-actions` | Block 4 | OEE per shift, vision quality and the alarm Actions (`afia/aveiro/alarms/<cell>`), with the `PressOeeQuality` and `PlantAlarms` dashboards. |
| `04-historian-postgres` | Block 4b | `PlantHistorian`, writing `oee_shift`, `alarms` and `energy_readings` to your own database, preloaded with a week of history. |
| `05-agents-hitl` | Blocks 5 and 6 | `PlantLlm` and the `PlantAdvisor` agent. Every oven setpoint write it proposes waits for your approval in HUB (**Agents → Approvals**). `AgentApprovals` dashboard. |
| `06-fault-drills` | Block 7 | On / off cells that start and stop fault drills on your own broker, with the `FaultDrills` dashboard. The shared plant and the other participants are not affected. |

## The day at a glance

<table>
<tr>
<td valign="top" width="50%">

<b>☀️ Morning</b> · 09:30–13:00<br><sub>From machine to context</sub>

<table>
<tr><td><code>09:45</code></td><td align="center"><b>1</b></td><td>Where the plant's data comes from</td><td align="center"></td></tr>
<tr><td><code>10:25</code></td><td align="center"><b>2</b></td><td>First contact with Coreflux</td><td align="center"><code>00</code></td></tr>
<tr><td><code>11:20</code></td><td align="center"><b>3</b></td><td>Connecting the machines</td><td align="center"><code>01</code></td></tr>
<tr><td><code>12:05</code></td><td align="center"><b>4</b></td><td>Creating context: the UNS</td><td align="center"><code>02 · 03</code></td></tr>
<tr><td><code>12:35</code></td><td align="center"><b>4b</b></td><td>Historian: the plant's memory</td><td align="center"><code>04</code></td></tr>
</table>

</td>
<td valign="top" width="50%">

<b>🌇 Afternoon</b> · 15:00–17:30<br><sub>Agents and agentic workflows</sub>

<table>
<tr><td><code>15:00</code></td><td align="center"><b>5</b></td><td>What an agent is (and is not)</td><td align="center"><code>05</code></td></tr>
<tr><td><code>15:30</code></td><td align="center"><b>6</b></td><td>Agents that give insights</td><td align="center"></td></tr>
<tr><td><code>16:10</code></td><td align="center"><b>7</b></td><td>Decisions: human in the loop</td><td align="center"><code>06</code></td></tr>
<tr><td><code>16:45</code></td><td align="center"><b>8</b></td><td>Security and governance (overview)</td><td align="center"></td></tr>
<tr><td><code>17:05</code></td><td align="center"><b>9</b></td><td>MCP demo: ask the plant</td><td align="center"></td></tr>
</table>

</td>
</tr>
</table>

## How the shared plant works

- **One host.** Every simulator, the historian database and the plant broker answer on `PLANT_HOST`. Your broker connects out to them; nothing connects in to your broker.
- **One oven.** There is one paint curing oven with one setpoint. An approved setpoint write from your agent changes it for everyone (bounded to 150–210 °C and logged with the writer), and the oven returns to 180 °C 15 minutes after the last write.
- **Your own faults.** Notebook `06` sets retained flags `lab/faults/<fault>` on your broker, and the live layer from notebook `01` applies them before publishing to your UNS. Your alarms, historian and agent see the drill; nobody else does.

| Drill (`lab/faults/<fault>`) | What changes on your UNS |
|---|---|
| `press_vibration_drift` | `vibracao_mm_s` +6.8 mm/s (`VIB_HIGH`), `temp_oleo_c` +6 C; tightening torque -4.5 Nm, angle +9, `resultado` 0; vision NOK `dent` |
| `oven_temp_excursion` | `temp_zona1_c` +18 C (`OVEN_TEMP_HIGH`), `temp_zona2_c` +16.2 C, `humidade_pct` -2.7, `espessura_verniz_um` -6.3; vision NOK `paint_run` |
| `weld_defect_burst` | `corrente_ka` +1.8 kA, `alarme` 103 (`WELD_103`); vision NOK `weld_spatter` |
| `compressor_pressure_drop` | `pressao_bar` -2.6 bar (`AIR_PRESSURE_LOW`), `carga_pct` 98, `potencia_kw` +6.6 |

## Plant reference

<details>
<summary><b>Protocols, ports, tags and UNS paths</b></summary>

All on `PLANT_HOST`. UNS topics start with `afia/aveiro/`.

| Cell | Protocol, port | Tags | UNS path |
|---|---|---|---|
| Stamping press `prensa_01` | Modbus TCP `5020`, unit 1, holding registers | `estado` (0 stop, 1 run, 2 fault, 3 setup), `contador_golpes`, `tonelagem_kn`, `temp_oleo_c`, `vibracao_mm_s`, `pecas_boas`, `pecas_rejeitadas` | `stamping/line_01/prensa_01/…` |
| Spot-welding cell `celula_soldadura_03` | Siemens S7 `102`, S7-1200, rack 0, slot 1, `DB1` | `pontos_soldadura`, `corrente_ka`, `tempo_ciclo_s`, `desgaste_eletrodo_pct`, `alarme` (0, 101, 102, 103) | `body_shop/line_01/celula_soldadura_03/…` |
| Paint curing oven `forno_cura_01` | OPC UA `4840` (`OPCUA_ENDPOINT`), `ns=2`, anonymous | `temp_zona1_c`, `temp_zona2_c`, `humidade_pct`, `espessura_verniz_um`, `setpoint_temp_c` (write via `…/setpoint_temp_c/set`) | `paint/line_01/forno_cura_01/…` |
| Tightening station `estacao_aperto_05` (optional) | EtherNet/IP `44818` | `binario_nm`, `angulo_graus`, `resultado` (1 OK, 0 NOK), `vin` | `assembly/line_01/estacao_aperto_05/…` |
| Utilities `energia_ar` | Modbus TCP `5021`, unit 1, holding registers | `potencia_kw`, `energia_kwh`, `pressao_bar`, `carga_pct` | `utilities/site/energia_ar/…` |
| Vision `visao_01` | MQTT `1883` on the plant broker | `inspection` (JSON: `resultado`, `tipo_defeito`, `confianca`) | `assembly/line_01/visao_01/inspection` |
| MES `ordem_atual` | MQTT `1883` on the plant broker, retained | JSON: `referencia`, `cadencia_alvo`, `quantidade_planeada`, `turno` | `enterprise/mes/ordem_atual` |
| Historian | PostgreSQL `5432`, database `PARTICIPANT_ID` | tables `oee_shift`, `alarms`, `energy_readings`; users `historian` and `historian_ro` (read only) | — |

</details>

## Repository layout

```
builders-of-things/
├── README.md / README.pt.md   this guide
├── index.html                 start page with the PT / EN switch
├── presentation/
│   ├── en/  pt/               the day page, slides for Blocks 1 to 9 and the activities
│   └── assets/                shared css, js, font and logos
├── lot-project/
│   ├── en/                    notebooks 00 to 06, English explanations
│   └── pt/                    notebooks 00 to 06, Portuguese explanations
└── LICENSE                    GNU GPL v3.0
```

## License

[GNU GPL v3.0](LICENSE). Plus Jakarta Sans is under the SIL Open Font License 1.1 ([`presentation/assets/fonts/OFL.txt`](presentation/assets/fonts/OFL.txt)).
