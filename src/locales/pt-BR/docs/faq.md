# Perguntas frequentes

Estas são as que mais recebo no GitHub. Se a sua não estiver aqui, pergunte em [Discussions](https://github.com/Koimsurai/Arke/discussions). Se alguma coisa está com defeito, o caminho mais rápido é Configurações › Sobre e atualizações › “Relatar um problema”, que já preenche a versão e o log e oculta os nomes da sua conta, do PC e dos arquivos. Você vê tudo antes de enviar.

## O Arke custa alguma coisa?

Não. Não existe versão paga, todos os recursos são para todos, e não há anúncios nem contas. Se quiser apoiar, [é assim](/docs/project#Apoiar-o-Arke).

## Posso usar no trabalho?

Pode. Não precisa pagar nem me pedir. A AGPL trata de quem modifica o Arke e o distribui, ou oferece a versão modificada como serviço de rede. Só nesses casos você precisa publicar o seu código-fonte. Para simplesmente usar, não há nenhuma restrição.

## Ele vai bagunçar o meu PC?

O Arke não mexe no Windows por causa de um recurso que você não ativou. O que cada recurso muda está em [O que o Arke altera no seu PC](/docs/system), e, se não quiser mais o Arke, você pode [remover tudo](/docs/update#Remover-o-Arke).

## Por que o Windows ou o meu antivírus mostra um aviso?

O Arke ainda não tem assinatura de código, então o SmartScreen e os antivírus nunca viram antes os arquivos de uma nova versão. A [página da versão](https://github.com/Koimsurai/Arke/releases/latest) traz o SHA-256 e a análise do VirusTotal de cada arquivo.

Se quiser ter certeza, a CLI do GitHub diz se um arquivo foi mesmo compilado pelo meu repositório:

```
gh attestation verify arke-setup.exe -R Koimsurai/Arke
```

## Como saber se o que baixei é o Arke de verdade?

Só publico a versão para Windows no GitHub e no Scoop, com um espelho no SourceForge. A versão para Linux está no GitHub e nos repositórios de [arke-packages](https://github.com/Koimsurai/arke-packages). O que estiver em qualquer outro lugar não é meu. `arke-explorer.com` e `github.com/arke-file-explorer`, por exemplo, foram pegos [distribuindo trojans](https://github.com/Koimsurai/Arke/issues/1034).

## Win+E abre a minha pasta do usuário em vez das unidades

Em Configurações › Guias e janelas, mude “Novas janelas abrem em” para Página Inicial. Suas unidades e favoritos estão lá.

## Alguns itens do menu de contexto demoram demais

Eles são adicionados por outros programas, e o Arke precisa esperar a resposta deles. O TortoiseSVN ou um serviço de nuvem pode levar vários segundos. O Arke mostra na hora os itens que viu da última vez, então você pode clicar neles sem esperar. Se algum passar do tempo limite toda vez, me avise.

## Os resultados da pesquisa podem aparecer como ícones?

Ainda não. Resultados das subpastas e do computador inteiro só têm a exibição de detalhes. Ícones e Fotos estão sendo acompanhados em [#1211](https://github.com/Koimsurai/Arke/issues/1211).

## Os arquivos não são copiados para o meu celular

Desbloqueie o celular Android depois de conectá-lo e escolha “Transferência de arquivos” na notificação de USB. iPhones e a maioria das câmeras só deixam o PC ler arquivos, nunca gravar. No Explorador de Arquivos é igual.

## O Arke não abre

Anexe o log à sua issue. Sem ele, é bem difícil eu descobrir o motivo. Ele fica em `%LOCALAPPDATA%\Arke\arke.log` no Windows e em `~/.local/state/arke/arke.log` no Linux.

## Vai ter versão para Linux ou Mac?

Já existe uma [prévia para Linux](/docs/linux).

A do Mac eu vou fazer com certeza, e um primeiro teste mostrou que o Arke roda lá. Só que ainda não tenho um Mac para testar, então não sei dizer quando. Vou dar notícias em [#1314](https://github.com/Koimsurai/Arke/discussions/1314).
