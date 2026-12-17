import { PaginaCatalogo } from "@/components/pagina-catalogo";

export default async function Roupas({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const parametros = await searchParams;
  return <PaginaCatalogo modo="roupas" parametros={parametros} />;
}
