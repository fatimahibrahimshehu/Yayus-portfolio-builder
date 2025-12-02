import products from "@/data/products";
import Image from "next/image";

export default function ProductDetails({ params }) {
  const product = products.find((p) => p.id === Number(params.id));

  if (!product) {
    return <div className="text-light p-5">Product not found</div>;
  }

  return (
    <div className="container text-light mt-5">
      <div className="row justify-content-center">
        <div className="col-lg-6 text-center">
          <Image
            src={product.image}
            alt={product.name}
            width={500}
            height={500}
            className="rounded mb-4"
          />
          <h2 className="text-warning">{product.name}</h2>
          <h4>Price: {product.price}</h4>
          <p className="mt-3">{product.description}</p>
        </div>
      </div>
    </div>
  );
}
