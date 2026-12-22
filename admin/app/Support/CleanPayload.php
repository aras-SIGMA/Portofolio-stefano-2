<?php

namespace App\Support;

use Illuminate\Support\Str;

/** Sanitasi input publik sebelum disimpan: tanpa konten bebas/HTML/PII di query. */
class CleanPayload
{
    public static function path(?string $value, int $max = 200): ?string
    {
        if ($value === null) return null;
        $trimmed = trim($value);
        if ($trimmed === '') return null;

        return Str::limit(preg_replace('/[\r\n\t]+/', ' ', $trimmed) ?? '', $max, '');
    }

    public static function referrer(?string $value): ?string
    {
        if (!$value) return null;
        $parts = parse_url(trim($value));
        if (!is_array($parts) || empty($parts['host'])) return null;

        $host = $parts['host'] . (isset($parts['path']) ? $parts['path'] : '');

        return Str::limit($host, 200, '');
    }

    public static function sessionHash(?string $value): ?string
    {
        if (!$value) return null;

        return hash('sha256', $value . config('app.key'));
    }

    public static function scalarMap(?array $values, int $limit = 5): ?array
    {
        if (!$values) return null;
        $out = [];
        foreach (array_slice($values, 0, $limit, true) as $key => $value) {
            if (!is_string($key) || !preg_match('/^[a-zA-Z0-9_.-]{1,40}$/', $key)) continue;
            if (is_string($value)) {
                $out[$key] = Str::limit(trim(preg_replace('/[\r\n\t]+/', ' ', $value) ?? ''), 100, '');
            } elseif (is_int($value) || is_float($value) || is_bool($value)) {
                $out[$key] = $value;
            }
        }

        return $out ?: null;
    }
}
