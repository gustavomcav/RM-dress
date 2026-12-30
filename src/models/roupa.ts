export type TipoRoupa = "top" | "calcinha" | "maio" | "saida";
export const tamanhos = ["PP", "P", "M", "G", "GG"] as const;
export type Tamanho = (typeof tamanhos)[number];

export interface DadosRoupa {
  id: string;
  tipo: TipoRoupa;
  nome: string;
  precoCentavos: number;
  cor: string;
  vendido: boolean;
  reservado: boolean;
  estampa: boolean;
  tamanho: Tamanho;
  marca: string;
  foto: string;
  dataLancamento: string;
  quantidadeParcelas: number;
}

export type RoupaDaApi = DadosRoupa & { parcelamentoTexto: string };

export function nomeComMarca(roupa: Pick<DadosRoupa, "nome" | "marca">): string {
	return `${roupa.nome} - ${roupa.marca}`;
}

export abstract class Roupa {
  abstract readonly tipo: TipoRoupa;

  constructor(
    public id: string,
    public nome: string,
    public precoCentavos: number,
    public cor: string,
    public vendido: boolean,
    public reservado: boolean,
    public estampa: boolean,
    public tamanho: Tamanho,
    public marca: string,
    public foto: string,
    public dataLancamento: string,
    public quantidadeParcelas: number,
    public parcelamentoTexto = "",
  ) {}

  get categoria(): string {
    return this.tipo === "top" || this.tipo === "calcinha" ? "Biquínis" : this.tipo === "maio" ? "Maiôs" : "Saídas";
  }

  get rotuloTipo(): string {
    return { top: "Top", calcinha: "Calcinha", maio: "Maiô", saida: "Saída de praia" }[this.tipo];
  }

  toJSON(): DadosRoupa {
    return {
      id: this.id,
      tipo: this.tipo,
      nome: this.nome,
      precoCentavos: this.precoCentavos,
      cor: this.cor,
      vendido: this.vendido,
      reservado: this.reservado,
      estampa: this.estampa,
      tamanho: this.tamanho,
      marca: this.marca,
      foto: this.foto,
      dataLancamento: this.dataLancamento,
      quantidadeParcelas: this.quantidadeParcelas,
    };
  }
}

export class Top extends Roupa { readonly tipo = "top" as const; }
export class Calcinha extends Roupa { readonly tipo = "calcinha" as const; }
export class Maio extends Roupa { readonly tipo = "maio" as const; }
export class SaidaDePraia extends Roupa { readonly tipo = "saida" as const; }

export function criarRoupa(dados: DadosRoupa & { parcelamentoTexto?: string }): Roupa {
  const args = [dados.id, dados.nome, dados.precoCentavos, dados.cor, dados.vendido, dados.reservado, dados.estampa, dados.tamanho, dados.marca, dados.foto, dados.dataLancamento, dados.quantidadeParcelas, dados.parcelamentoTexto ?? ""] as const;
  switch (dados.tipo) {
    case "top": return new Top(...args);
    case "calcinha": return new Calcinha(...args);
    case "maio": return new Maio(...args);
    case "saida": return new SaidaDePraia(...args);
  }
}

export function formatarPreco(centavos: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(centavos / 100);
}
