# Was Arke nicht macht

Ich sage oft Nein. Viele mögen Arke, weil es einfach ist. Deshalb lehne ich alles ab, was es schwerer oder langsamer machen würde. Hier steht, worum ich am häufigsten gebeten werde und warum ich mich so entschieden habe.

## Plugins

Ein Plugin läuft in Arke. Stürzt es ab, sieht es aus, als wäre Arke abgestürzt. Und sobald die Schnittstelle öffentlich ist, müsste ich bei jeder Änderung an der Architektur aufpassen, dass die Plugins anderer Leute nicht kaputtgehen. Das ist für einen allein zu viel.

Wenn andere Programme mit Arke zusammenarbeiten sollen, geht das schon jetzt von außen: Sie können den aktuellen Ordner und die ausgewählten Dateien lesen oder den ganzen PC durchsuchen. Wie, steht in der [Integrationsanleitung](https://github.com/Koimsurai/Arke/blob/main/docs/integration.md) (auf Englisch).

## Öffnen- und Speichern-Dialoge anderer Programme ersetzen

Windows sieht dafür keinen richtigen Weg vor. Ein Teil von Arke müsste in jedes Programm, und das kommt auch Virenscannern verdächtig vor. Falls ich es je mache, wird es eine Option, die standardmäßig aus ist. Die Einzelheiten stehen in [dieser Diskussion](https://github.com/Koimsurai/Arke/discussions/1288).

## Als Administrator laufen

Ein Dateimanager ist den ganzen Tag offen. Ihm die ganze Zeit die höchsten Rechte zu lassen, ist zu gefährlich. Wenn etwas sie braucht, zum Beispiel eine Änderung in Program Files, fragt Arke nur für diesen einen Vorgang danach.

## Das Kontextmenü von Windows benutzen

Das Menü von Windows wartet, bis jedes Programm geantwortet hat. Je mehr Sie installiert haben, desto langsamer wird es. Genau das will ich vermeiden.

Die Einträge anderer Programme finden Sie trotzdem in Arke, unter „Weitere Optionen“. Halten Sie beim Rechtsklick `Shift` gedrückt, um alle sofort zu sehen, oder schalten Sie das unter Einstellungen › Kontextmenü dauerhaft ein. Wenn Sie nur wenige benutzen, ist es praktischer, sie in der ersten Ebene anzuheften.

## Sonderfälle für ein einzelnes Programm

Würde ich für ein Programm eine Ausnahme machen, ginge Arke kaputt, sobald sich dieses Programm ändert. Deshalb benutzen alle dieselbe Schnittstelle.

## Ein eingebauter Browser

Eine Browser-Engine ist größer als ganz Arke, braucht viel Arbeitsspeicher und muss ständig gegen Sicherheitslücken aktualisiert werden.

## Eine Einstellung für alles

Jeder neue Schalter ist etwas, das alle zusätzlich verstehen müssen. Ich baue nur dann einen ein, wenn die Gewohnheiten wirklich auseinandergehen und ich keine Lösung finde, die für die meisten passt.

## Pull Requests, vorerst

An der Architektur und am Design will ich noch vieles ändern, deshalb nehme ich noch keine an. Das wird sich wahrscheinlich um 1.0 herum ändern. Bis dahin hilft am meisten ein [Issue](https://github.com/Koimsurai/Arke/issues), in dem steht, wo Sie hängen geblieben sind. Das nützt mir mehr als eine fertige Lösung.
