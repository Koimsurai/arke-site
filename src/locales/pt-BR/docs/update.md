# Atualizar e remover

Mais ou menos uma vez por hora, o Arke consulta o GitHub para ver se há uma nova versão. Se houver, ele a baixa em segundo plano e faz a troca na próxima vez que você reiniciar o Arke. As [novidades](/changelog) dizem o que mudou em cada versão.

## Quando ele não se atualiza

O Arke não se atualiza enquanto você está copiando alguma coisa, nem baixa nada em uma conexão limitada, como a internet compartilhada do celular.

Se você não quer atualizações automáticas de jeito nenhum, desative-as em Configurações › Sobre e atualizações.

## Quando o antivírus bloqueia o Arke

Sem assinatura, cada nova versão parece um arquivo totalmente desconhecido, e alguns antivírus bloqueiam primeiro e perguntam depois. Se uma atualização for bloqueada no meio do caminho, o Arke volta para a versão que você tinha e avisa. Permita o `arke.exe` no antivírus e atualize de novo.

## Remover o Arke

Use “Remover o Arke deste computador” em Configurações › Sobre e atualizações. Antes de tudo, ele mostra o que será excluído. Depois disso, as pastas voltam a abrir no Explorador de Arquivos, e o serviço, os atalhos, as senhas salvas e todos os dados somem. Se você acha que pode voltar, marque “Manter minhas configurações”.

Se você instalou pelo Scoop, execute isto no final:

```
scoop uninstall arke
```
