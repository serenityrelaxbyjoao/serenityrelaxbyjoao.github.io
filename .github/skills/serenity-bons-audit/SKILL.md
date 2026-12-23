---
name: serenity-bons-audit
description: Audita visualmente todos os modelos de bons cadeaux Serenity sem corrigir nem publicar.
---

# Serenity Bons Audit

Esta skill separa deteção, diagnóstico e correção.

## Quando usar

- Auditar todos os modelos de bons cadeaux.
- Comparar pré-visualização, Gestão, PDF, PNG e impressão.
- Verificar contraste local sobre fundos reais.
- Verificar nomes e mensagens longas.
- Procurar cortes, sobreposições, desalinhamentos e QR ilegível.

## Regras

- Usar apenas dados fictícios.
- Não alterar fundos originais.
- Não alterar preços, regras comerciais, pagamentos ou bons emitidos.
- Não publicar, implantar ou fazer checkout real.
- Não corrigir durante uma auditoria: gerar o relatório primeiro.

## Execução única

Na raiz do repositório:

```powershell
.\serenity-bons-audit.cmd
```

O comando inicia um servidor local temporário, executa Playwright, axe-core, Pixelmatch/PyMuPDF/OpenCV e grava os resultados em `scripts/voucher-audit/reports/`.

## Ferramentas

- Playwright: capturas, PDF, dimensões e estados responsivos.
- axe-core: acessibilidade e contraste onde o DOM permite.
- Pixelmatch: diferenças rasterizadas entre versões comparáveis.
- PyMuPDF: rasterização e inspeção dos PDF.
- OpenCV: deteção de QR, cortes e diferenças visuais.
- Impeccable: critérios de tipografia e hierarquia visual.

## Deteção

Para cada modelo:

1. Capturar estado normal, nome longo e mensagem longa.
2. Medir todos os blocos DOM em coordenadas do canevas `1536 x 1024`.
3. Procurar:
   - cortes e overflow;
   - colisões entre blocos;
   - margem exterior insuficiente;
   - texto demasiado pequeno;
   - QR ou código ilegível;
   - alterações entre pré-visualização, PDF e PNG.
4. Para cada texto, amostrar a fotografia ou fundo real por baixo da caixa.
5. Calcular contraste relativo entre a cor efetiva do texto e a luminosidade local.
6. Usar cores claras apenas em fundos escuros e cores escuras apenas em fundos claros.
7. Preservar o dourado apenas quando o contraste mínimo estiver correto.

## Relatório

O relatório deve incluir:

- modelo e ficheiro responsável;
- gravidade;
- prova automática;
- captura ilustrada;
- caixas e coordenadas;
- recomendação concreta;
- indicação se a correção é específica do modelo ou comum.

## Próxima fase

Correções só são permitidas após apresentação do relatório e autorização explícita.
