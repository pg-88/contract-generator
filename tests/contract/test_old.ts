import { DocumentGenerator, DocumentParams, DocumentConfig } from '../../ContractGenerator';
import { Page } from '../../modules/geometry'

async function testDocumentGenerator() {

    console.log('%cInizio Test', 'color: red; font-size: 32px');

    const generator = new DocumentGenerator('test.json');


    const params: DocumentParams = {
        nomeFile: "Documento Generato.pdf",
        // allegaDocDopo: "",
        // allegaDocPrima: "",
        numPagina: {
            label: "Pag",
            fontId: "testiPiccoli",
            totPages: "di"
        },
        parti: {
            fornitore: {
                denominazione: "Supplier Co",
                codiceFiscale: "123456789",
                indirizzoCompleto: "Via Supplier, 1, 00100 Roma"
            },
            cliente: {
                denominazione: "Acme Corp",
                codiceFiscale: "987654321",
                indirizzoCompleto: "Via Client, 2, 20100 Milano troppo lungo per essere stampato"
            }
        },
        tipOutput: 'd', // 'f' to open in a new window for visual inspection.
        dynamicFields: {
            numeroContratto: 'ABC123',
            data: new Date().toLocaleDateString('it-IT', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            })

        },

        dynamicElements: {
            TABLE1: {
                type: 'table',
                config: {
                    head: [['Column 1', 'Column 2']],
                    body: [
                        ['Row 1, Col 1', 'Row 1, Col 2'],
                        ['Row 2, Col 1', 'Row 2, Col 2'],
                        ['Row 3, Col 1', 'Row 3, Col 2'],
                        ['Row 4, Col 1', 'Row 4, Col 2'],
                        ['Row 5, Col 1', 'Row 5, Col 2'],
                        ['Row 6, Col 1', 'Row 6, Col 2'],
                        ['Row 7, Col 1', 'Row 7, Col 2'],
                        ['Row 8, Col 1', 'Row 8, Col 2'],
                        ['Row 9, Col 1', 'Row 9, Col 2']
                    ],
                    theme: 'plain',
                    headStyles: {
                        fillColor: "#9aa0ff",

                    },
                    columnStyles: {
                        0: {
                            fontStyle: 'bold'
                        }
                    },
                    styles: {
                        lineWidth: 0.01,
                        lineColor: 50
                    }
                }
            }
        }
    };

    try {
        const output = await generator.generateDocument(params);
        console.log("Document generated successfully:", output);
    } catch (error) {
        console.error("Error generating document:", error);
    }
}

// Run the test.

let pagina = new Page(210, 279.5, {
    top: 10,
    bottom: 10,
    left: 10,
    right: 8
});

testDocumentGenerator();