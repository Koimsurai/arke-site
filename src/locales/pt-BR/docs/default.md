# Definir o Arke como padrão

Ative “Abrir pastas no Arke” em Configurações › Integração. As pastas que outros programas abrem passam a aparecer no Arke, inclusive com o “Mostrar na pasta” do navegador. Se um dia quiser o Explorador de Arquivos de volta, desative a opção e tudo volta a ser como era.

## Abrir o Arke também com Win+E

Essa é outra opção, logo abaixo: “Win+E e o ícone do Explorador de Arquivos também abrem o Arke”. Ela precisa ser ativada à parte.

Se o Explorador de Arquivos continuar aparecendo, o mais provável é que seja uma mudança do Windows. Desde o fim de 2026, alguns PCs mandam o Win+E direto para o Explorador de Arquivos, sem perguntar qual programa usar. O Arke ainda consegue interceptar o atalho enquanto está em execução, então deixe ativado “Continuar em execução após fechar as janelas” em Configurações › Geral. Já o ícone do Explorador de Arquivos na barra de tarefas fica fora do alcance dele. Desafixe esse ícone e fixe o do Arke no lugar.

## O Explorador de Arquivos pisca quando abro uma pasta na área de trabalho

A área de trabalho, na verdade, faz parte do Explorador de Arquivos. Em alguns PCs ela abre as pastas por conta própria, e o Arke precisa esperar a janela aparecer para assumir a pasta e fechar a janela. Por isso você a vê por um instante. Com pastas abertas de qualquer outro lugar isso não acontece. Estou acompanhando o problema em [#1862](https://github.com/Koimsurai/Arke/issues/1862).

## Com o QTTabBar, algumas pastas não abrem no Arke

O QTTabBar transforma as novas janelas do Explorador de Arquivos em guias, então o Arke nunca vê uma janela nova para assumir. Os dois recursos se atrapalham e você precisa escolher um: desative no QTTabBar a opção de abrir novas janelas como guias, ou desative “Abrir pastas no Arke”.

## Por que as janelas Abrir e Salvar dos outros programas continuam iguais

Essas janelas rodam dentro do outro programa. Para trocá-las, uma parte do Arke teria que entrar em cada programa do seu PC. Se algo desse errado, quem quebraria seria o seu navegador ou o Word, e você nem saberia que a culpa era do Arke. Já dediquei muito tempo a isso. O que descobri, e o que penso até agora, está [nesta discussão](https://github.com/Koimsurai/Arke/discussions/1288).

## Excluí o exe e agora as pastas não abrem

Se “Abrir pastas no Arke” estava ativado quando você excluiu o arquivo, o Windows continua procurando um Arke que não existe mais. Baixe-o de novo (a versão portátil serve) e execute isto em um terminal:

```
arke --restore-explorer
```

As pastas voltam a abrir no Explorador de Arquivos, e depois você já pode excluir essa cópia do Arke.
