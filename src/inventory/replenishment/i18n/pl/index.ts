import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "magazyn",
    replenishment: "uzupełnianie zapasów",
    reorderRule: "stan minimalny",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, której zapasy uzupełniasz.",
      placeholder: "Wybierz firmę",
    },
    warehouseId: {
      label: "Magazyn",
      description: "Magazyn, do którego zamawiasz towar.",
      placeholder: "Wybierz magazyn",
    },
    productId: {
      label: "Produkt",
      description: "Produkt, którego dotyczy reguła.",
      placeholder: "Wybierz produkt",
    },
    vendorId: {
      label: "Dostawca",
      description: "Pokaż tylko produkty zamawiane u tego dostawcy.",
      placeholder: "Wybierz dostawcę",
    },
    noVendor: {
      label: "Bez dostawcy",
      description: "Pokaż tylko produkty bez aktualnej ceny dostawcy.",
    },
    search: {
      label: "Szukaj",
      description: "Nazwa produktu, SKU lub magazyn.",
      placeholder: "Szukaj produktów",
    },
    reorderPoint: {
      label: "Stan minimalny",
      description:
        "Zamów, gdy prognoza (na stanie minus zarezerwowane plus w zamówieniu) spadnie poniżej tej wartości. Puste pole usuwa regułę.",
      placeholder: "20",
    },
    reorderQuantity: {
      label: "Ilość zamówienia",
      description:
        "Tyle zamawiamy co najmniej. Jeśli brakuje więcej do stanu minimalnego, zamówienie będzie większe.",
      placeholder: "50",
    },
    stockLevelIds: {
      label: "Wiersze do zamówienia",
      description:
        "Wiersze raportu, które chcesz zamówić. Puste pole zamawia każdy wiersz z dostawcą.",
    },
  },
  response: {
    id: "ID",
    productName: "Produkt",
    sku: "SKU",
    warehouseName: "Magazyn",
    onHand: "Na stanie",
    reserved: "Zarezerwowane",
    onOrder: "Zamówione lub w drodze",
    projected: "Po dostawach",
    reorderPoint: "Minimum",
    reorderQuantity: "Ilość zamówienia",
    suggestedQuantity: "Do zamówienia",
    vendorName: "Dostawca",
    unitPrice: "Cena jednostkowa",
    currency: "Waluta",
    leadTimeDays: "Czas dostawy (dni)",
    expectedDate: "Przewidywana dostawa",
    noVendor: "Brak dostawcy",
    canWrite: "Możesz edytować",
    hasRule: "Reguła ustawiona",
  },
  report: {
    title: "Do zamówienia",
    titleShort: "Do zamówienia",
    description: "Produkty poniżej minimum, ile zamówić i u kogo.",
    success: {
      title: "Raport uzupełniania wczytany",
      description: "Te produkty trzeba zamówić.",
    },
    widget: {
      configuredQuantity: "Ustawiona ilość zamówienia: {{quantity}}",
      orderAll: "Zamów wszystko",
      order: "Zamów",
      empty:
        "Nic do zamówienia. Każdy produkt z regułą jest powyżej swojego minimum.",
      noVendor: "Brak dostawcy",
      noCompany: "Nie należysz jeszcze do żadnej firmy.",
      onOrderNote:
        "Tu znajdziesz produkty z ustalonym stanem minimalnym. Liczą się otwarte zamówienia, szkice i dostawy z innych magazynów.",
      presetNoVendor: "Bez dostawcy",
      rules: "Stany minimalne",
      vendorPrices: "Cenniki dostawców",
      leadTime: "{{days}} dni",
      addPrice: "Dodaj cenę dostawcy",
    },
  },
  order: {
    title: "Zamów te produkty",
    titleShort: "Zamów",
    description: "Powstanie jeden szkic zamówienia na dostawcę i magazyn.",
    consequence: "Szkice nie są wysyłane. Sprawdź je i wyślij w module Zakupy.",
    success: {
      title: "Szkice zamówień zakupu utworzone",
      description: "Następny krok: sprawdzić i wysłać w module Zakupy.",
    },
    response: {
      orders: "Szkice zamówień zakupu",
      poId: "Zamówienie zakupu",
      poNumber: "Numer zamówienia",
      vendorName: "Dostawca",
      warehouseName: "Magazyn",
      lineCount: "produkty",
      total: "Razem",
      currency: "Waluta",
      withoutVendor: "Niezamówione: brak dostawcy",
    },
    widget: {
      net: "{{amount}} netto",
      gross: "{{amount}} brutto",
      createdOne: "Jeden szkic zamówienia jest gotowy",
      created: "Utworzone szkice zamówień: {{count}}",
      none: "Nic do zamówienia. Każdy produkt z regułą jest pokryty.",
      open: "Otwórz",
      skipped: "Pominięte, najpierw dodaj cenę dostawcy:",
      submit: "Utwórz szkice zamówień",
      submitOne: "Utwórz szkic zamówienia",
      products: {
        one: "{{count}} produkt",
        few: "{{count}} produkty",
        many: "{{count}} produktów",
        other: "{{count}} produktu",
      },
    },
  },
  reorderRuleList: {
    title: "Stany minimalne",
    titleShort: "Stany minimalne",
    description:
      "Stan minimalny i ilość zamówienia dla każdego produktu i magazynu. Na tej podstawie system proponuje zamówienia.",
    success: {
      title: "Stany minimalne wczytane",
      description: "Stany minimalne są aktualne.",
    },
    widget: {
      add: "Dodaj regułę",
      edit: "Edytuj",
      remove: "Usuń",
      empty:
        "Brak stanów minimalnych. Dodaj pierwszy, żeby system wiedział, kiedy zamawiać.",
      noCompany: "Nie należysz jeszcze do żadnej firmy.",
      below: "Poniżej minimum",
    },
  },
  reorderRuleSet: {
    title: "Ustaw stan minimalny",
    titleShort: "Stan minimalny",
    description:
      "Ustaw stan minimalny i ilość zamówienia produktu w magazynie.",
    success: {
      title: "Stan minimalny zapisany",
      description:
        "Uzupełnianie zapasów korzysta już z nowego minimum i ilości zamówienia.",
    },
  },
  widget: {
    back: "Wstecz",
    cancel: "Anuluj",
    save: "Zapisz regułę",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje co najmniej jednego pola lub jest ono niepoprawne.",
    },
    network: {
      title: "Problem z połączeniem",
      description: "Brak połączenia z serwerem. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Zaloguj się",
      description: "Zaloguj się, żeby zarządzać uzupełnianiem zapasów.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Potrzebujesz uprawnień do edycji magazynu w tej firmie.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Ten rekord nie istnieje lub należy do innej firmy.",
    },
    server: {
      title: "Błąd serwera",
      description: "Żądanie się nie powiodło. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Coś poszło nie tak. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Dane zmieniły się w międzyczasie. Odśwież stronę i spróbuj ponownie.",
    },
    noVendor:
      "Brak ceny dostawcy dla: {{products}}. Najpierw dodaj cenę dostawcy, potem zamów ponownie.",
    warehouseNotFound:
      "Ten magazyn nie istnieje, jest nieaktywny lub należy do innej firmy.",
    productNotFound: "Ten produkt nie istnieje lub należy do innej firmy.",
    invalidRule: "Ilość zamówienia wymaga ustawienia stanu minimalnego.",
    noCompany: "Nie należysz jeszcze do żadnej firmy.",
    orderFailed:
      "Nie udało się utworzyć szkicu zamówienia dla {{vendor}}: {{reason}}",
  },
};
