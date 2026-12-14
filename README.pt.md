<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="presentation/assets/logo/builders-of-things-white.svg">
  <img src="presentation/assets/logo/builders-of-things-black.svg" alt="Builders of Things" width="360">
</picture>

<h3>Agentes de IA no IoT industrial</h3>
<p><i>Workshop prático de um dia · AFIA × Coreflux · Aveiro</i></p>

<p>
  <img src="https://img.shields.io/badge/Coreflux-LoT_Notebooks-eb470b?style=flat-square" alt="LoT">
  <img src="https://img.shields.io/badge/languages-PT_%7C_EN-1f2328?style=flat-square" alt="PT | EN">
  <img src="https://img.shields.io/badge/setup-browser_%2B_VS_Code-2ea44f?style=flat-square" alt="setup">
  <img src="https://img.shields.io/badge/license-GPL--3.0-6e7781?style=flat-square" alt="GPL-3.0">
</p>

<p><sub>com a tecnologia</sub><br>
<a href="https://coreflux.org">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="presentation/assets/logo/coreflux-horizontal-light.png">
    <img src="presentation/assets/logo/coreflux-horizontal-dark.png" alt="Coreflux" width="150">
  </picture>
</a></p>

<p><b>Português</b> · <a href="README.md">English</a></p>
<p><a href="#antes-do-dia">Antes do dia</a> &nbsp;·&nbsp; <a href="#no-dia">No dia</a> &nbsp;·&nbsp; <a href="#o-dia-num-relance">Agenda</a> &nbsp;·&nbsp; <a href="#referência-da-fábrica">Referência da fábrica</a></p>

</div>

---

Tudo o que um participante precisa para o workshop de um dia **«Builders of Things: Uso de Agentes em IoT Industrial»**: as slides, as atividades e os notebooks LoT. O exemplo ao vivo é uma fábrica de componentes automóveis em Aveiro: uma prensa de estampagem, uma célula de soldadura por pontos, um forno de cura da pintura, uma estação de aperto, inspeção por visão, o MES e as utilidades do site.

> [!NOTE]
> Não corres nenhum servidor. A fábrica é um simulador partilhado, e o teu broker vem da organização do evento no Coreflux Portal.

## Antes do dia

- **Um portátil com um browser.**
- **Este repositório**, clonado ou descarregado em ZIP e descompactado:
  ```bash
  git clone https://github.com/CorefluxCommunity/builders-of-things.git
  ```
- **Visual Studio Code com a extensão Coreflux LoT Notebooks** (procura *LoT Notebooks* na vista Extensions), ou o **Coreflux HUB** no browser.
- **Acesso à organização do evento no Coreflux Portal**, onde está o teu broker para o dia.

## No dia

1. **Abre a apresentação.** Faz duplo clique no [`index.html`](index.html), escolhe **PT** ou **EN** e carrega em **Começar**. A página do dia tem as slides dos Blocos 1 a 9 e as atividades. As setas mudam de passo, `F` põe em ecrã inteiro. Não precisa de servidor nem de internet. (No VS Code, usa a extensão Live Preview: o browser integrado pode não seguir links entre páginas locais.)
2. **Liga-te ao teu broker** do Coreflux Portal, com o host e as credenciais que aparecem lá, no VS Code (LoT Notebooks) ou no Coreflux HUB.
3. **Corre o notebook `00-setup.lotnb`** com os valores que o formador te der: `PLANT_HOST`, `OPCUA_ENDPOINT`, o teu `PARTICIPANT_ID`, as duas passwords do historian e a API key do LLM. Seis células, e depois confirma com `-listEnv` e `-listSecrets`.
4. **Faz o deploy dos notebooks por ordem**, como mostra a página do dia: do `01` ao `04` de manhã, o `05` e o `06` à tarde.

Os notebooks estão em [`lot-project/pt/`](lot-project/pt/) e [`lot-project/en/`](lot-project/en/). Só as explicações estão traduzidas; o código LoT, os tópicos e os nomes são iguais. Abre só uma língua: as duas pastas definem os mesmos connectors, models e actions.

| Notebook | Quando | O que fazes deploy |
|---|---|---|
| `00-setup` | Bloco 2 | As definições e os secrets do teu broker. |
| `01-connectors-ot` | Bloco 3 | Modbus TCP (prensa, utilidades), Siemens S7 (soldadura), OPC UA (forno, com setpoint escrevível dentro de limites), EtherNet/IP opcional (aperto) e a ponte `PlantFeed` para a visão e o MES. Depois as Actions da **camada ao vivo**, que publicam as tags em bruto no UNS: sem elas o UNS fica vazio. |
| `02-uns-models` | Bloco 4 | Os models do UNS ISA-95 e dos KPI, e o dashboard `PlantOverview` (**HUB → Dashboards**). |
| `03-kpi-actions` | Bloco 4 | OEE por turno, qualidade da visão e as Actions de alarme (`afia/aveiro/alarms/<cell>`), com os dashboards `PressOeeQuality` e `PlantAlarms`. |
| `04-historian-postgres` | Bloco 4b | `PlantHistorian`, que escreve `oee_shift`, `alarms` e `energy_readings` na tua base de dados, já com uma semana de histórico. |
| `05-agents-hitl` | Blocos 5 e 6 | `PlantLlm` e o agent `PlantAdvisor`. Cada escrita de setpoint do forno que ele propõe espera pela tua aprovação no HUB (**Agents → Approvals**). Dashboard `AgentApprovals`. |
| `06-fault-drills` | Bloco 7 | Células on / off que iniciam e param simulacros de avaria no teu broker, com o dashboard `FaultDrills`. A fábrica partilhada e os outros participantes não são afetados. |

## O dia num relance

<table>
<tr>
<td valign="top" width="50%">

<b>☀️ Manhã</b> · 09h30–13h00<br><sub>Da máquina ao contexto</sub>

<table>
<tr><td><code>09h45</code></td><td align="center"><b>1</b></td><td>De onde vêm os dados da fábrica</td><td align="center"></td></tr>
<tr><td><code>10h25</code></td><td align="center"><b>2</b></td><td>Primeiro contacto com o Coreflux</td><td align="center"><code>00</code></td></tr>
<tr><td><code>11h20</code></td><td align="center"><b>3</b></td><td>Ligar as máquinas</td><td align="center"><code>01</code></td></tr>
<tr><td><code>12h05</code></td><td align="center"><b>4</b></td><td>Criar contexto: o UNS</td><td align="center"><code>02 · 03</code></td></tr>
<tr><td><code>12h35</code></td><td align="center"><b>4b</b></td><td>Historian: a memória da fábrica</td><td align="center"><code>04</code></td></tr>
</table>

</td>
<td valign="top" width="50%">

<b>🌇 Tarde</b> · 15h00–17h30<br><sub>Do contexto aos agentes</sub>

<table>
<tr><td><code>15h00</code></td><td align="center"><b>5</b></td><td>O que é um agente (e o que não é)</td><td align="center"><code>05</code></td></tr>
<tr><td><code>15h30</code></td><td align="center"><b>6</b></td><td>Agentes que dão insights</td><td align="center"></td></tr>
<tr><td><code>16h10</code></td><td align="center"><b>7</b></td><td>Decisões: human in the loop</td><td align="center"><code>06</code></td></tr>
<tr><td><code>16h45</code></td><td align="center"><b>8</b></td><td>Segurança e governação (visão geral)</td><td align="center"></td></tr>
<tr><td><code>17h05</code></td><td align="center"><b>9</b></td><td>Demo MCP: perguntar à fábrica</td><td align="center"></td></tr>
</table>

</td>
</tr>
</table>

## Como funciona a fábrica partilhada

- **Um host.** Todos os simuladores, a base de dados do historian e o broker da fábrica respondem no `PLANT_HOST`. O teu broker liga-se a eles; nada se liga ao teu broker.
- **Um forno.** Há um único forno de cura da pintura com um único setpoint. Uma escrita de setpoint aprovada pelo teu agent muda-o para todos (limitada a 150–210 °C e registada com quem escreveu), e o forno volta aos 180 °C 15 minutos depois da última escrita.
- **As tuas avarias.** O notebook `06` define flags retidas `lab/faults/<fault>` no teu broker, e a camada ao vivo do notebook `01` aplica-as antes de publicar no teu UNS. Os teus alarmes, historian e agent veem o simulacro; mais ninguém vê.

| Simulacro (`lab/faults/<fault>`) | O que muda no teu UNS |
|---|---|
| `press_vibration_drift` | `vibracao_mm_s` +6.8 mm/s (`VIB_HIGH`), `temp_oleo_c` +6 C; binário de aperto -4.5 Nm, ângulo +9, `resultado` 0; visão NOK `dent` |
| `oven_temp_excursion` | `temp_zona1_c` +18 C (`OVEN_TEMP_HIGH`), `temp_zona2_c` +16.2 C, `humidade_pct` -2.7, `espessura_verniz_um` -6.3; visão NOK `paint_run` |
| `weld_defect_burst` | `corrente_ka` +1.8 kA, `alarme` 103 (`WELD_103`); visão NOK `weld_spatter` |
| `compressor_pressure_drop` | `pressao_bar` -2.6 bar (`AIR_PRESSURE_LOW`), `carga_pct` 98, `potencia_kw` +6.6 |

## Referência da fábrica

<details>
<summary><b>Protocolos, portas, tags e caminhos no UNS</b></summary>

Tudo no `PLANT_HOST`. Os tópicos do UNS começam por `afia/aveiro/`.

| Célula | Protocolo, porta | Tags | Caminho no UNS |
|---|---|---|---|
| Prensa de estampagem `prensa_01` | Modbus TCP `5020`, unidade 1, holding registers | `estado` (0 parada, 1 a trabalhar, 2 avaria, 3 setup), `contador_golpes`, `tonelagem_kn`, `temp_oleo_c`, `vibracao_mm_s`, `pecas_boas`, `pecas_rejeitadas` | `stamping/line_01/prensa_01/…` |
| Célula de soldadura `celula_soldadura_03` | Siemens S7 `102`, S7-1200, rack 0, slot 1, `DB1` | `pontos_soldadura`, `corrente_ka`, `tempo_ciclo_s`, `desgaste_eletrodo_pct`, `alarme` (0, 101, 102, 103) | `body_shop/line_01/celula_soldadura_03/…` |
| Forno de cura `forno_cura_01` | OPC UA `4840` (`OPCUA_ENDPOINT`), `ns=2`, anónimo | `temp_zona1_c`, `temp_zona2_c`, `humidade_pct`, `espessura_verniz_um`, `setpoint_temp_c` (escrita por `…/setpoint_temp_c/set`) | `paint/line_01/forno_cura_01/…` |
| Estação de aperto `estacao_aperto_05` (opcional) | EtherNet/IP `44818` | `binario_nm`, `angulo_graus`, `resultado` (1 OK, 0 NOK), `vin` | `assembly/line_01/estacao_aperto_05/…` |
| Utilidades `energia_ar` | Modbus TCP `5021`, unidade 1, holding registers | `potencia_kw`, `energia_kwh`, `pressao_bar`, `carga_pct` | `utilities/site/energia_ar/…` |
| Visão `visao_01` | MQTT `1883` no broker da fábrica | `inspection` (JSON: `resultado`, `tipo_defeito`, `confianca`) | `assembly/line_01/visao_01/inspection` |
| MES `ordem_atual` | MQTT `1883` no broker da fábrica, retido | JSON: `referencia`, `cadencia_alvo`, `quantidade_planeada`, `turno` | `enterprise/mes/ordem_atual` |
| Historian | PostgreSQL `5432`, base de dados `PARTICIPANT_ID` | tabelas `oee_shift`, `alarms`, `energy_readings`; utilizadores `historian` e `historian_ro` (só leitura) | — |

</details>

## Organização do repositório

```
builders-of-things/
├── README.md / README.pt.md   este guia
├── index.html                 página inicial com o interruptor PT / EN
├── presentation/
│   ├── pt/  en/               a página do dia, as slides dos Blocos 1 a 9 e as atividades
│   └── assets/                css, js, tipo de letra e logótipos partilhados
├── lot-project/
│   ├── pt/                    notebooks 00 a 06, explicações em português
│   └── en/                    notebooks 00 a 06, explicações em inglês
└── LICENSE                    GNU GPL v3.0
```

## Licença

[GNU GPL v3.0](LICENSE). O tipo de letra Plus Jakarta Sans está sob a SIL Open Font License 1.1 ([`presentation/assets/fonts/OFL.txt`](presentation/assets/fonts/OFL.txt)).
