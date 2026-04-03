use axum::{
    Router,
    http::{Method, header},
    routing::post,
};
use tower_http::cors::{Any, CorsLayer};

mod image_processor;
mod printer;

#[tokio::main]
async fn main() {
    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods([Method::POST, Method::OPTIONS])
        .allow_headers([header::CONTENT_TYPE]);

    let app = Router::new()
        .route("/api/submit-drawing", post(image_processor::handle_drawing))
        .layer(cors);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
