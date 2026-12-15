import { ImageResponse } from "next/og";
import { getMovieProfile } from "@/lib/awards";
import { isCrawlerRequest, isLinkPreviewRequest } from "@/lib/crawler";
import { yearOf } from "@/lib/format";
import { getClientIp, getUserAgent, hasMdblistBypass } from "@/lib/geo";
import { getRatings } from "@/lib/mdblist";
import { loadMovie } from "@/lib/movieData";
import { OG_FONT, OG_FONTS } from "@/lib/og";
import { scoreMovie } from "@/lib/score";
import {
  backdropUrl,
  posterUrl,
  type TmdbMovieDetail,
} from "@/lib/tmdb";

export const alt = "Film details and GFED score";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 86400;

const FONT = OG_FONT;
const BRAND = "#74bcc8";
const TEXT = "#f2f3f5";
const MUTED = "#a4a9b0";
const FAINT = "#7b8087";

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [movie, crawler, preview, clientIp, userAgent, bypass] =
    await Promise.all([
      loadMovie(id, "en"),
      isCrawlerRequest(),
      isLinkPreviewRequest(),
      getClientIp(),
      getUserAgent(),
      hasMdblistBypass(),
    ]);

  if (!movie) {
    return new ImageResponse(<FallbackCard />, { ...size, fonts: OG_FONTS });
  }

  // Search engines and scrapers get the card without a ratings lookup; only
  // people-facing link previews still pay for MDBList.
  const withRatings = !crawler || preview;
  const imdbId = movie.imdb_id;
  const [profile, ratings] = await Promise.all([
    imdbId ? getMovieProfile(imdbId).catch(() => null) : null,
    imdbId && withRatings
      ? getRatings(imdbId, {
          clientIp,
          userAgent,
          path: `/movie/${id}/opengraph-image`,
          releaseDate: movie.release_date,
          bypass,
        })
      : null,
  ]);
  const media = ratings?.status === "ok" ? ratings.media : null;
  const score = scoreMovie(profile, media);

  return new ImageResponse(
    <MovieCard
      movie={movie}
      poster={posterUrl(movie.poster_path, "w500")}
      backdrop={backdropUrl(movie.backdrop_path, "w1280")}
      total={score.total}
      grade={score.grade}
    />,
    { ...size, fonts: OG_FONTS },
  );
}

function MovieCard({
  movie,
  poster,
  backdrop,
  total,
  grade,
}: {
  movie: TmdbMovieDetail;
  poster: string | null;
  backdrop: string | null;
  total: number | null;
  grade: string | null;
}) {
  const year = yearOf(movie.release_date);
  const director =
    movie.credits.crew.find((member) => member.job === "Director")?.name ??
    null;
  const meta = [
    year,
    movie.runtime ? `${movie.runtime} min` : null,
    director,
  ]
    .filter(Boolean)
    .join("  ·  ");
  const titleSize =
    movie.title.length > 54 ? 42 : movie.title.length > 38 ? 50 : 62;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#0b0c0d",
        fontFamily: FONT,
      }}
    >
      {backdrop && (
        <img
          src={backdrop}
          alt=""
          width={1200}
          height={630}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            objectFit: "cover",
            opacity: 0.58,
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          backgroundImage:
            "linear-gradient(90deg, rgba(11,12,13,0.98) 0%, rgba(11,12,13,0.93) 44%, rgba(11,12,13,0.48) 78%, rgba(11,12,13,0.72) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          backgroundImage:
            "linear-gradient(180deg, rgba(11,12,13,0.34) 0%, rgba(11,12,13,0) 34%, rgba(11,12,13,0.52) 72%, rgba(11,12,13,0.96) 100%)",
        }}
      />
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          padding: "50px 56px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            minWidth: 0,
            paddingRight: 48,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 19,
              fontWeight: 600,
              letterSpacing: "0.2em",
              color: "#ffffff",
            }}
          >
            GFED
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 46,
              maxWidth: 720,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: titleSize,
                fontWeight: 600,
                lineHeight: 1.06,
                letterSpacing: "-0.03em",
                color: TEXT,
              }}
            >
              {movie.title}
            </div>

            {meta && (
              <div
                style={{
                  display: "flex",
                  marginTop: 20,
                  fontSize: 19,
                  color: MUTED,
                }}
              >
                {meta}
              </div>
            )}
          </div>

          <div style={{ display: "flex", flex: 1 }} />

          <div style={{ display: "flex" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 14,
                  fontWeight: 600,
                  letterSpacing: "0.16em",
                  color: BRAND,
                }}
              >
                GFED SCORE
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  marginTop: 6,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: 78,
                    fontWeight: 700,
                    lineHeight: 1,
                    letterSpacing: "-0.05em",
                    color: "#ffffff",
                  }}
                >
                  {total !== null ? Math.round(total) : "—"}
                </div>
                <div
                  style={{
                    display: "flex",
                    marginLeft: 10,
                    fontSize: 20,
                    color: FAINT,
                  }}
                >
                  / 100
                </div>
                {grade && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 40,
                      height: 40,
                      marginLeft: 18,
                      borderRadius: 10,
                      border: "1px solid rgba(116,188,200,0.55)",
                      color: BRAND,
                      fontSize: 20,
                      fontWeight: 600,
                    }}
                  >
                    {grade}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center" }}>
          {poster ? (
            <img
              src={poster}
              alt=""
              width={260}
              height={390}
              style={{
                width: 260,
                height: 390,
                objectFit: "cover",
                borderRadius: 16,
                border: "1px solid rgba(255,255,255,0.16)",
                boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
              }}
            />
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 260,
                height: 390,
                borderRadius: 16,
                border: "1px solid rgba(255,255,255,0.14)",
                backgroundColor: "rgba(255,255,255,0.04)",
                color: FAINT,
                fontSize: 15,
                letterSpacing: "0.24em",
              }}
            >
              GFED
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FallbackCard() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0b0c0d",
        fontFamily: FONT,
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: "0.2em",
          color: BRAND,
        }}
      >
        GFED
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 18,
          fontSize: 48,
          fontWeight: 600,
          letterSpacing: "-0.02em",
          color: TEXT,
        }}
      >
        Film index
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 12,
          fontSize: 18,
          color: MUTED,
        }}
      >
        Every rating and honour of a film
      </div>
    </div>
  );
}
